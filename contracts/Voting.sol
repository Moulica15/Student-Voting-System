// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;


contract Voting {

    struct Voter {
        bool voted;
        uint vote;
    }

    struct Candidate {
        string name;
        uint voteCount;
    }

    mapping(string => Voter) public voters;

    Candidate[] public candidates;

    constructor() {
    candidates.push(Candidate({name: "Moulica", voteCount: 0}));
    candidates.push(Candidate({name: "Ruby", voteCount: 0}));
    candidates.push(Candidate({name: "ThanuShree", voteCount: 0}));
    }


    function vote(string memory usn, uint candidateIndex) public {

        require(!voters[usn].voted, "Already voted");

        voters[usn].voted = true;
        voters[usn].vote = candidateIndex;

        candidates[candidateIndex].voteCount++;
    }

    function getVotes(uint index) public view returns(uint){
        return candidates[index].voteCount;
    }

}
