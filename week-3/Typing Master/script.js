

const textDisplay = document.getElementById("textDisplay");
const inputBox = document.getElementById("inputBox");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const resultText = document.getElementById("resultText");
const startBtn = document.querySelector(".start-btn");

// Random Text List
// const texts = [
//   "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
//   "Typing speed is a crucial skill.",
//   "Similique vero soluta fugit magni numquam eligendi?",
//   "Fast typing helps save time.",
//   "Mollitia nisi omnis eos.",
//   "The quick brown fox jumps over the lazy dog.",
//   "Web development requires patience."
// ];

// // Generate Random Paragraph
// function getRandomText() {
//   let result = "";
//   const count = Math.floor(Math.random() * 1) + 1;

//   for (let i = 0; i < count; i++) {
//     result += texts[Math.floor(Math.random() * texts.length)] + " ";
//   }

//   return result.trim();
// }
// const text = getRandomText();


async function getRandomText() {
  const res = await fetch("https://baconipsum.com/api/?type=all-meat&sentences=1");
  const data = await res.json();
  return data.join(" ");
}

let text = "";

async function init() {
  text = await getRandomText();
  loadText();
}

init();

let startTime = null;
let timer = 60;
let interval = null;
let started = false;

// Load text on screen
function loadText() {
  textDisplay.innerHTML = "";
  text.split("").forEach(char => {
    const span = document.createElement("span");
    span.innerText = char;
    textDisplay.appendChild(span);
  });
}
loadText();

// Start Timer
function startTest() {
  if (started) return;
  started = true;

  startTime = new Date();

  interval = setInterval(() => {
    timer--;
    timeEl.innerText = timer + "s";

    if (timer === 0) {
      endTest();
    }
  }, 1000);
}

// Typing Event
inputBox.addEventListener("input", () => {

  if (!started) startTest();

  const input = inputBox.value.split("");
  const spans = textDisplay.querySelectorAll("span");

  let correct = 0;

  spans.forEach((span, index) => {
    const char = input[index];

    if (char == null) {
      span.classList.remove("correct", "incorrect");
    } 
    else if (char === span.innerText) {
      span.classList.add("correct");
      span.classList.remove("incorrect");
      correct++;
    } 
    else {
      span.classList.add("incorrect");
      span.classList.remove("correct");
    }
  });

  // Accuracy
  const accuracy = input.length > 0
    ? Math.round((correct / input.length) * 100)
    : 100;

  accuracyEl.innerText = accuracy + "%";

  // Live WPM
  const timePassed = (new Date() - startTime) / 1000;
  const wpm = timePassed > 0
    ? Math.round((correct / 5) / (timePassed / 60))
    : 0;

  wpmEl.innerText = wpm;

  // Stop when finished   
  if (input.length === text.length) {
    endTest();
  }
});

// End Test
function endTest() {
  clearInterval(interval);
  inputBox.disabled = true;

  const spans = textDisplay.querySelectorAll("span");

  let correct = 0;

  spans.forEach(span => {
    if (span.classList.contains("correct")) {
      correct++;
    }
  });

  const timeTaken = (new Date() - startTime) / 1000;

 
  const minutes = Math.max(timeTaken / 60, 1 / 60);

  const finalWPM = Math.round((correct / 3) / minutes);

  console.log("Correct:", correct);
  console.log("Time:", timeTaken);
  console.log("WPM:", finalWPM);

 
  if (finalWPM >= 20) {
    resultText.innerText = "Good Performance";
    resultText.style.color = "#22c55e";
  } else {
    resultText.innerText = "Bad Performance";
    resultText.style.color = "#ef4444";
  }
}


// Restart Button
startBtn.addEventListener("click", () => {
  location.reload();
});

class Counter extends React.Component{
  constructor() {
    super(this.props)
    
  }
}


