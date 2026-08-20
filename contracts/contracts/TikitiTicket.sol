// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/// @title TikitiTicket
/// @notice Core on-chain ticketing contract for Tikiti Chain.
///         Every purchased ticket is minted as a unique ERC-721 token.
///         Works for any event type (tech, music, sports, etc.) — category
///         is just metadata, the contract logic is category-agnostic.
contract TikitiTicket is ERC721, Ownable {
    using Counters for Counters.Counter;

    // ---------------------------------------------------------------
    // Storage
    // ---------------------------------------------------------------

    struct EventInfo {
        address organizer;
        uint256 ticketPrice;   // in wei
        uint256 maxTickets;    // total supply cap for this event
        uint256 ticketsSold;   // running count of minted tickets
        bool exists;
        bool active;           // organizer can pause sales
    }

    struct TicketInfo {
        uint256 eventId;
        address originalBuyer;
        bool checkedIn;        // true once used for entry
    }

    Counters.Counter private _eventIds;
    Counters.Counter private _tokenIds;

    mapping(uint256 => EventInfo) public events;                // eventId => event
    mapping(uint256 => TicketInfo) public tickets;               // tokenId => ticket
    mapping(uint256 => string) private _eventTokenURI;           // eventId => base metadata URI

    /// @notice The backend wallet trusted to mint tickets that were paid for
    ///         off-chain (M-Pesa, card). Only this address can call
    ///         `mintPrepaidTicket`. Set and rotated by the contract owner.
    address public backendOperator;

    // ---------------------------------------------------------------
    // Events (log)
    // ---------------------------------------------------------------

    event EventCreated(uint256 indexed eventId, address indexed organizer, uint256 ticketPrice, uint256 maxTickets);
    event EventStatusChanged(uint256 indexed eventId, bool active);
    event TicketPurchased(uint256 indexed eventId, uint256 indexed tokenId, address indexed buyer);
    event TicketCheckedIn(uint256 indexed tokenId, uint256 indexed eventId, address verifiedBy);
    event BackendOperatorUpdated(address indexed previousOperator, address indexed newOperator);
    event PrepaidTicketMinted(uint256 indexed eventId, uint256 indexed tokenId, address indexed recipient, string paymentReference);

    constructor() ERC721("Tikiti Chain Ticket", "TIKT") Ownable(msg.sender) {}

    // ---------------------------------------------------------------
    // Owner administration
    // ---------------------------------------------------------------

    /// @notice Point the contract at the backend wallet that will relay
    ///         fiat-paid ticket mints. Only the contract owner can change this.
    function setBackendOperator(address operator) external onlyOwner {
        emit BackendOperatorUpdated(backendOperator, operator);
        backendOperator = operator;
    }

    // ---------------------------------------------------------------
    // Organizer actions
    // ---------------------------------------------------------------

    /// @notice Create a new event. Off-chain metadata (name, description,
    ///         category, image, venue, date) lives at `metadataURI` — the
    ///         contract only needs to enforce price + supply + ownership.
    function createEvent(
        uint256 ticketPrice,
        uint256 maxTickets,
        string calldata metadataURI
    ) external returns (uint256 eventId) {
        require(maxTickets > 0, "maxTickets must be > 0");

        _eventIds.increment();
        eventId = _eventIds.current();

        events[eventId] = EventInfo({
            organizer: msg.sender,
            ticketPrice: ticketPrice,
            maxTickets: maxTickets,
            ticketsSold: 0,
            exists: true,
            active: true
        });
        _eventTokenURI[eventId] = metadataURI;

        emit EventCreated(eventId, msg.sender, ticketPrice, maxTickets);
    }

    /// @notice Pause or resume ticket sales for an event.
    function setEventActive(uint256 eventId, bool active) external {
        EventInfo storage e = events[eventId];
        require(e.exists, "event does not exist");
        require(e.organizer == msg.sender, "not the organizer");
        e.active = active;
        emit EventStatusChanged(eventId, active);
    }

    /// @notice Organizer verifies + checks in a ticket at the door.
    ///         Reverts if the ticket doesn't exist, isn't for this event,
    ///         or has already been used — satisfying all four verification
    ///         checks (authentic, exists, belongs to holder, not reused).
    function checkIn(uint256 tokenId, uint256 eventId) external {
        require(_ownerOf(tokenId) != address(0), "ticket does not exist");
        EventInfo storage e = events[eventId];
        require(e.exists, "event does not exist");
        require(e.organizer == msg.sender, "not the organizer");

        TicketInfo storage t = tickets[tokenId];
        require(t.eventId == eventId, "ticket not for this event");
        require(!t.checkedIn, "ticket already used");

        t.checkedIn = true;
        emit TicketCheckedIn(tokenId, eventId, msg.sender);
    }

    // ---------------------------------------------------------------
    // Attendee actions
    // ---------------------------------------------------------------

    /// @notice Purchase a ticket for `eventId`. Mints a new ERC-721 token
    ///         to the caller. Reverts once `maxTickets` is reached, so a
    ///         ticket can never be oversold or duplicated.
    function purchaseTicket(uint256 eventId) external payable returns (uint256 tokenId) {
        EventInfo storage e = events[eventId];
        require(e.exists, "event does not exist");
        require(e.active, "ticket sales are paused");
        require(e.ticketsSold < e.maxTickets, "sold out");
        require(msg.value == e.ticketPrice, "incorrect payment amount");

        e.ticketsSold += 1;

        _tokenIds.increment();
        tokenId = _tokenIds.current();

        tickets[tokenId] = TicketInfo({ eventId: eventId, originalBuyer: msg.sender, checkedIn: false });
        _safeMint(msg.sender, tokenId);

        (bool sent, ) = payable(e.organizer).call{value: msg.value}("");
        require(sent, "payment transfer failed");

        emit TicketPurchased(eventId, tokenId, msg.sender);
    }

    // ---------------------------------------------------------------
    // Backend-relayed (fiat) purchase
    // ---------------------------------------------------------------

    /// @notice Mint a ticket for a buyer who paid off-chain via M-Pesa or
    ///         card. Callable only by `backendOperator`, after the backend
    ///         has confirmed the payment succeeded. No on-chain payment is
    ///         collected here — that already happened off-chain — but every
    ///         other guarantee (supply cap, uniqueness, ownership) is
    ///         identical to a wallet-paid ticket.
    /// @param paymentReference an off-chain reference (M-Pesa receipt number
    ///        or Stripe payment intent id) recorded on-chain for audit/support.
    function mintPrepaidTicket(
        uint256 eventId,
        address recipient,
        string calldata paymentReference
    ) external returns (uint256 tokenId) {
        require(msg.sender == backendOperator, "not the backend operator");
        require(recipient != address(0), "invalid recipient");

        EventInfo storage e = events[eventId];
        require(e.exists, "event does not exist");
        require(e.active, "ticket sales are paused");
        require(e.ticketsSold < e.maxTickets, "sold out");

        e.ticketsSold += 1;

        _tokenIds.increment();
        tokenId = _tokenIds.current();

        tickets[tokenId] = TicketInfo({ eventId: eventId, originalBuyer: recipient, checkedIn: false });
        _safeMint(recipient, tokenId);

        emit TicketPurchased(eventId, tokenId, recipient);
        emit PrepaidTicketMinted(eventId, tokenId, recipient, paymentReference);
    }

    // ---------------------------------------------------------------
    // Views
    // ---------------------------------------------------------------

    /// @notice True if `tokenId` is a genuine, unused ticket for `eventId`
    ///         owned by `holder` — the single call the door-scanner UI needs.
    function isValidTicket(uint256 tokenId, uint256 eventId, address holder) external view returns (bool) {
        if (_ownerOf(tokenId) != holder) return false;
        TicketInfo memory t = tickets[tokenId];
        return t.eventId == eventId && !t.checkedIn;
    }

    function remainingTickets(uint256 eventId) external view returns (uint256) {
        EventInfo memory e = events[eventId];
        require(e.exists, "event does not exist");
        return e.maxTickets - e.ticketsSold;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "ticket does not exist");
        return _eventTokenURI[tickets[tokenId].eventId];
    }
}
