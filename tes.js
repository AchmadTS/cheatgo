let fullTime = 90;
let addedTime = 6;

let IndonesiaGoal = 2;
let BahrainGoal = 1;

// let totalTime = fullTime + addedTime;

// console.log("Added Time: " + addedTime);
// console.log("Total Time: " + totalTime);



function logikaWasit() {
    while (IndonesiaGoal > BahrainGoal) {
        addedTime++;

        if (addedTime === 9) {
            BahrainGoal = 2;
        }

    }
    let totalTime = fullTime + addedTime;

    console.log("Added Time: " + addedTime);
    console.log("Total Time: " + totalTime);
}

logikaWasit();