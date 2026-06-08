const holesContainer = document.getElementById("holesContainer");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const hitsDisplay = document.getElementById("hits");
const missesDisplay = document.getElementById("misses");
const timeDisplay = document.getElementById("time");

let score = 0;
let lives = 3;
let hits = 0;
let misses = 0;
let gameTime = 60;
let bombsAvoided = 0;

let spawnSpeed;
let currentCreature;
let activeCreature = null;

let spawnInterval;
let timerInterval;
let speedInterval;
let disappearTimeout;

const creatures = [
    { type:"normal", image:"images/normal.png", value:5 },
    { type:"gold", image:"images/gold.png", value:20 },
    { type:"life", image:"images/life.png", value:0 },
    { type:"bomb", image:"images/bomb.png", value:0 }
];

const desktopHolePositions = [
    {x:5, y:8},
    {x:20, y:18},
    {x:37, y:9},
    {x:55, y:20},
    {x:75, y:10},

    {x:10, y:40},
    {x:28, y:48},
    {x:48, y:35},
    {x:68, y:46},
    {x:84, y:38},

    {x:6, y:70},
    {x:24, y:78},
    {x:44, y:66},
    {x:63, y:80},
    {x:82, y:70}
];

const mobileHolePositions = [
    {x:5, y:8},
    {x:38, y:13},
    {x:68, y:8},

    {x:15, y:35},
    {x:48, y:42},
    {x:72, y:35},

    {x:5, y:65},
    {x:38, y:72},
    {x:68, y:65}
];

document.getElementById("startBtn").addEventListener("click", startCountdown);

function startCountdown(){
    document.getElementById("startModal").style.display = "none";

    let count = 3;
    const countdown = document.getElementById("countdown");

    countdown.style.display = "block";
    countdown.textContent = count;

    const interval = setInterval(() => {
        count--;

        if(count > 0){
            countdown.textContent = count;
        }else if(count === 0){
            countdown.textContent = "GO!";
        }else{
            clearInterval(interval);
            countdown.style.display = "none";
            startGame();
        }
    }, 1000);
}

function startGame(){
    const difficulty = document.getElementById("difficulty").value;

    if(difficulty === "easy"){
        spawnSpeed = 1500;
    }else if(difficulty === "medium"){
        spawnSpeed = 1000;
    }else{
        spawnSpeed = 700;
    }

    createHoles();

    spawnInterval = setInterval(spawnCreature, spawnSpeed);
    timerInterval = setInterval(updateTimer, 1000);
    speedInterval = setInterval(increaseSpeed, 10000);

    spawnCreature();
}

function createHoles(){
    holesContainer.innerHTML = "";

    let positions;

    if(window.innerWidth <= 768){
        positions = mobileHolePositions;
    }else{
        positions = desktopHolePositions;
    }

    positions.forEach((position) => {
        const holeBox = document.createElement("div");
        holeBox.classList.add("holeBox");

        holeBox.style.left = position.x + "%";
        holeBox.style.top = position.y + "%";

        const creatureImg = document.createElement("img");
        creatureImg.classList.add("creature");
        creatureImg.alt = "Creature";

        const hole = document.createElement("div");
        hole.classList.add("hole");

        holeBox.appendChild(creatureImg);
        holeBox.appendChild(hole);

        holesContainer.appendChild(holeBox);
    });
}

function spawnCreature(){
    clearTimeout(disappearTimeout);

    if(activeCreature){
        activeCreature.classList.remove("popUp");
    }

    const allCreatures = document.querySelectorAll(".creature");
    const randomIndex = Math.floor(Math.random() * allCreatures.length);

    activeCreature = allCreatures[randomIndex];
    currentCreature = chooseCreature();

    activeCreature.src = currentCreature.image;
    activeCreature.classList.add("popUp");
    activeCreature.onclick = catchCreature;

    disappearTimeout = setTimeout(() => {

    if(activeCreature && activeCreature.classList.contains("popUp")){

        if(currentCreature.type === "bomb"){
            bombsAvoided++;
        }
        else{
            misses++;
        }

        activeCreature.classList.remove("popUp");

        updateHUD();
    }

}, spawnSpeed * 0.85);
}

function chooseCreature(){
    const random = Math.random();

    if(random < 0.74){
        return creatures[0];
    }else if(random < 0.89){
        return creatures[3];
    }else if(random < 0.97){
        return creatures[2];
    }else{
        return creatures[1];
    }
}

function catchCreature(){
    clearTimeout(disappearTimeout);
    hits++;

    if(currentCreature.type === "normal"){
        score += 5;
    }else if(currentCreature.type === "gold"){
        score += 20;
    }else if(currentCreature.type === "life"){
        if(lives < 3){
            lives++;
        }
    }else if(currentCreature.type === "bomb"){
        lives--;
    }

    activeCreature.classList.remove("popUp");

    updateHUD();

    if(lives <= 0){
        endGame();
    }
}

function updateHUD(){
    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;
    hitsDisplay.textContent = hits;
    missesDisplay.textContent = misses;
}

function updateTimer(){
    gameTime--;

    timeDisplay.textContent = gameTime;

    if(gameTime <= 0){
        endGame();
    }
}

function increaseSpeed(){
    clearInterval(spawnInterval);

    spawnSpeed *= 0.9;

    if(spawnSpeed < 400){
        spawnSpeed = 400;
    }

    spawnInterval = setInterval(spawnCreature, spawnSpeed);
}

function endGame(){
    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    clearInterval(speedInterval);
    clearTimeout(disappearTimeout);

    let savedHighScore = localStorage.getItem("forestSpiritHighScore");

    if(savedHighScore === null || score > savedHighScore){
        localStorage.setItem("forestSpiritHighScore", score);
        savedHighScore = score;
    }

    document.getElementById("finalScore").textContent = score;
    document.getElementById("highScore").textContent = savedHighScore;
    document.getElementById("finalHits").textContent = hits;
    document.getElementById("finalMisses").textContent = misses;
    document.getElementById("finalBombsAvoided").textContent = bombsAvoided;
    document.getElementById("finalLives").textContent = lives;

    document.getElementById("resultsModal").classList.remove("hidden");
}