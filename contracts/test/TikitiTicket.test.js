const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TikitiTicket", function () {
  async function deployFixture() {
    const [organizer, buyer1, buyer2, stranger] = await ethers.getSigners();
    const TikitiTicket = await ethers.getContractFactory("TikitiTicket");
    const contract = await TikitiTicket.deploy();
    await contract.waitForDeployment();
    return { contract, organizer, buyer1, buyer2, stranger };
  }

  it("creates an event with the correct params", async function () {
    const { contract, organizer } = await deployFixture();
    const price = ethers.parseEther("0.01");

    await expect(contract.connect(organizer).createEvent(price, 2, "ipfs://event-1"))
      .to.emit(contract, "EventCreated")
      .withArgs(1, organizer.address, price, 2);

    const event = await contract.events(1);
    expect(event.organizer).to.equal(organizer.address);
    expect(event.maxTickets).to.equal(2);
  });

  it("mints a unique ticket on purchase and pays the organizer", async function () {
    const { contract, organizer, buyer1 } = await deployFixture();
    const price = ethers.parseEther("0.01");
    await contract.connect(organizer).createEvent(price, 2, "ipfs://event-1");

    await expect(
      contract.connect(buyer1).purchaseTicket(1, { value: price })
    ).to.changeEtherBalances([buyer1, organizer], [-price, price]);

    expect(await contract.ownerOf(1)).to.equal(buyer1.address);
  });

  it("prevents overselling beyond maxTickets", async function () {
    const { contract, organizer, buyer1, buyer2, stranger } = await deployFixture();
    const price = ethers.parseEther("0.01");
    await contract.connect(organizer).createEvent(price, 1, "ipfs://event-1");

    await contract.connect(buyer1).purchaseTicket(1, { value: price });

    await expect(
      contract.connect(buyer2).purchaseTicket(1, { value: price })
    ).to.be.revertedWith("sold out");
  });

  it("rejects incorrect payment amounts", async function () {
    const { contract, organizer, buyer1 } = await deployFixture();
    const price = ethers.parseEther("0.01");
    await contract.connect(organizer).createEvent(price, 5, "ipfs://event-1");

    await expect(
      contract.connect(buyer1).purchaseTicket(1, { value: ethers.parseEther("0.005") })
    ).to.be.revertedWith("incorrect payment amount");
  });

  it("lets only the organizer check a ticket in, and blocks re-entry", async function () {
    const { contract, organizer, buyer1, stranger } = await deployFixture();
    const price = ethers.parseEther("0.01");
    await contract.connect(organizer).createEvent(price, 5, "ipfs://event-1");
    await contract.connect(buyer1).purchaseTicket(1, { value: price });

    await expect(contract.connect(stranger).checkIn(1, 1)).to.be.revertedWith("not the organizer");

    await expect(contract.connect(organizer).checkIn(1, 1))
      .to.emit(contract, "TicketCheckedIn")
      .withArgs(1, 1, organizer.address);

    await expect(contract.connect(organizer).checkIn(1, 1)).to.be.revertedWith("ticket already used");
  });

  it("only lets the owner set the backend operator", async function () {
    const { contract, organizer, stranger } = await deployFixture();

    await expect(contract.connect(stranger).setBackendOperator(stranger.address)).to.be.reverted;

    // deployer (first signer from ethers.getSigners()) is the Ownable owner
    const [deployer] = await ethers.getSigners();
    await expect(contract.connect(deployer).setBackendOperator(organizer.address))
      .to.emit(contract, "BackendOperatorUpdated")
      .withArgs(ethers.ZeroAddress, organizer.address);

    expect(await contract.backendOperator()).to.equal(organizer.address);
  });

  it("lets only the backend operator mint prepaid (fiat-paid) tickets", async function () {
    const { contract, organizer, buyer1, stranger } = await deployFixture();
    const [deployer] = await ethers.getSigners();

    await contract.connect(organizer).createEvent(ethers.parseEther("0.01"), 5, "ipfs://event-1");
    await contract.connect(deployer).setBackendOperator(stranger.address); // stranger plays "backend wallet" here

    await expect(
      contract.connect(organizer).mintPrepaidTicket(1, buyer1.address, "MPESA-REF-123")
    ).to.be.revertedWith("not the backend operator");

    await expect(
      contract.connect(stranger).mintPrepaidTicket(1, buyer1.address, "MPESA-REF-123")
    )
      .to.emit(contract, "PrepaidTicketMinted")
      .withArgs(1, 1, buyer1.address, "MPESA-REF-123");

    expect(await contract.ownerOf(1)).to.equal(buyer1.address);
    const event = await contract.events(1);
    expect(event.ticketsSold).to.equal(1);
  });

  it("still enforces the ticket cap on prepaid mints", async function () {
    const { contract, organizer, buyer1, buyer2, stranger } = await deployFixture();
    const [deployer] = await ethers.getSigners();

    await contract.connect(organizer).createEvent(ethers.parseEther("0.01"), 1, "ipfs://event-1");
    await contract.connect(deployer).setBackendOperator(stranger.address);
    await contract.connect(stranger).mintPrepaidTicket(1, buyer1.address, "MPESA-REF-1");

    await expect(
      contract.connect(stranger).mintPrepaidTicket(1, buyer2.address, "MPESA-REF-2")
    ).to.be.revertedWith("sold out");
  });

  it("reports ticket validity correctly for the verification flow", async function () {
    const { contract, organizer, buyer1, stranger } = await deployFixture();
    const price = ethers.parseEther("0.01");
    await contract.connect(organizer).createEvent(price, 5, "ipfs://event-1");
    await contract.connect(buyer1).purchaseTicket(1, { value: price });

    expect(await contract.isValidTicket(1, 1, buyer1.address)).to.equal(true);
    expect(await contract.isValidTicket(1, 1, stranger.address)).to.equal(false);

    await contract.connect(organizer).checkIn(1, 1);
    expect(await contract.isValidTicket(1, 1, buyer1.address)).to.equal(false);
  });
});
