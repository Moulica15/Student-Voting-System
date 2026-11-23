let web3;
let contract;

const contractAddress = "0x3264049231025284713AA259A358131d8eB39EAA";

const abi = [
  { inputs: [], stateMutability: "nonpayable", type: "constructor" },
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "candidates",
    outputs: [
      { internalType: "string", name: "name", type: "string" },
      { internalType: "uint256", name: "voteCount", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
    constant: true,
  },
  {
    inputs: [{ internalType: "string", name: "", type: "string" }],
    name: "voters",
    outputs: [
      { internalType: "bool", name: "voted", type: "bool" },
      { internalType: "uint256", name: "vote", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
    constant: true,
  },
  {
    inputs: [
      { internalType: "string", name: "usn", type: "string" },
      { internalType: "uint256", name: "candidateIndex", type: "uint256" },
    ],
    name: "vote",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "index", type: "uint256" }],
    name: "getVotes",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
    constant: true,
  },
];

const students = {};
const adminUSN = "ADMIN";
const adminPass = "admin123";

// Standard connection helper
async function connectContract() {
  if (window.ethereum) {
    web3 = new Web3(window.ethereum);
    contract = new web3.eth.Contract(abi, contractAddress);
    return true;
  }
  return false;
}

// Ensure connection on every page load
window.onload = async () => {
  await connectContract();
};

// Load student data from CSV
async function loadStudents() {
  try {
    let response = await fetch("../students.csv");
    let data = await response.text();
    let rows = data.split("\n");
    rows.slice(1).forEach((row) => {
      let cols = row.split(",");
      if (cols.length >= 2) {
        students[cols[0].trim()] = cols[1].trim();
      }
    });
  } catch (e) {
    console.log("CSV error", e);
  }
}
loadStudents();

// Login Logic
function studentLogin() {
  let usn = document.getElementById("usn").value;
  let pass = document.getElementById("password").value;
  if (students[usn] === pass) {
    localStorage.setItem("usn", usn);
    window.location = "vote.html";
  } else {
    document.getElementById("error").innerText = "Invalid Login";
  }
}

function adminLogin() {
  if (
    document.getElementById("adminusn").value === adminUSN &&
    document.getElementById("adminpass").value === adminPass
  ) {
    window.location = "admin.html";
  } else {
    alert("Wrong admin login");
  }
}

// Voting Logic
async function vote() {
  const code = document.getElementById("code").value;
  if (code === "") return alert("Please enter a nominee code.");

  try {
    if (!contract) await connectContract();

    const usn = localStorage.getItem("usn");

    // --- NEW LOGIC: Check the blockchain first ---
    // This calls the 'voters' mapping in your Solidity contract
    const voterInfo = await contract.methods.voters(usn).call();

    if (voterInfo.voted) {
      alert(
        "⚠️ ACCESS DENIED: This USN (" + usn + ") has already cast a vote.",
      );
      // Redirect them so they can't stay on the page
      window.location = "thankyou.html";
      return;
    }
    // ----------------------------------------------

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const candidateIndex = parseInt(code);
    await contract.methods
      .vote(usn, candidateIndex)
      .send({ from: accounts[0] });

    alert("Vote submitted successfully!");
    window.location = "thankyou.html";
  } catch (error) {
    console.error("Voting error:", error);
    // This catches the 'require' revert from Solidity
    alert(
      "Transaction failed. It's possible this USN has already voted on the blockchain.",
    );
  }
}
// Admin Results Logic
async function loadResults() {
  try {
    // Force connection if contract object isn't initialized
    if (!contract) {
      await connectContract();
    }

    console.log("Fetching votes from blockchain...");

    // Fetch data for Alice (0), Bob (1), Charlie (2)
    const v1 = await contract.methods.getVotes(0).call();
    const v2 = await contract.methods.getVotes(1).call();
    const v3 = await contract.methods.getVotes(2).call();

    // Update UI elements
    const v1Elem = document.getElementById("v1");
    const v2Elem = document.getElementById("v2");
    const v3Elem = document.getElementById("v3");

    if (v1Elem) v1Elem.innerText = v1;
    if (v2Elem) v2Elem.innerText = v2;
    if (v3Elem) v3Elem.innerText = v3;

    console.log("Results fetched successfully:", {
      Alice: v1,
      Bob: v2,
      Charlie: v3,
    });
  } catch (error) {
    console.error("Blockchain read error:", error);
    alert(
      "Could not load results. Ensure MetaMask is connected to the correct network.",
    );
  }
}
