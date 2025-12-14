let spriteSheetStay;
let spriteSheetWalk;
let spriteSheetJump;
let spriteSheetHit;
let spriteSheetWeapon;
let currentFrame = 0;
let frameCount = 0;
const frameDelayStay = 5;  // stay 動畫每5幀更新一次
const frameDelayWalk = 5;  // walk 動畫每5幀更新一次
const frameDelayJump = 5;  // jump 動畫每5幀更新一次
const frameDelayHit = 5;   // hit 動畫每5幀更新一次
const frameDelayWeapon = 3;  // weapon 動畫每3幀更新一次
const scaleFactor = 2.5;  // 放大倍率

let state = 'stay';  // 'stay' 或 'walk' 或 'jump' 或 'hit'
let direction = 1;  // 1 for right, -1 for left
let characterX;  // 角色的 x 位置
let characterY;  // 角色的 y 位置
let characterBaseY;  // 角色的基準 y 位置（站立位置）
let moveSpeed = 3;  // 移動速度
let keysPressed = {};  // 追蹤目前按下的鍵
let jumpVelocity = 0;  // 跳躍速度（垂直）
const gravity = 0.5;  // 重力加速度
const jumpPower = 15;  // 跳躍初速度
let isJumping = false;  // 是否正在跳躍
let isAttacking = false;  // 是否正在攻擊
let weapons = [];  // 武器陣列
let weaponSpeed = 8;  // 武器移動速度

// Cirno 變數：嘗試載入 cirno/cirno.png（若不存在使用程式產生的佔位圖）
let cirnoSprite = null;
let cirnoLoaded = false;
const cirnoTotalFrames = 6;
const cirnoSpriteW = 187;
const cirnoSpriteH = 43;
let cirnoX = 0;
let cirnoY = 0;
let cirnoPlaceholder = null;
let cirnoAsked = false;
let cirnoDialogActive = false;
let cirnoQuestion = {
  text: '1 + 1 = ？',
  choices: ['1','2','3'],
  correct: 1
};
let cirnoChosen = -1;
let cirnoFeedbackTimer = 0;
// Cirno 動畫控制
let cirnoFrame = 0;
let cirnoFrameCount = 0;
const cirnoFrameDelay = 8;
// Brian 變數：左側 NPC（3 格，157x84）
let brianSprite = null;
let brianLoaded = false;
const brianTotalFrames = 3;
const brianSpriteW = 157;
const brianSpriteH = 84;
let brianX = 0;
let brianY = 0;
let brianPlaceholder = null;
let brianAsked = false;
let brianDialogActive = false;
let brianQuestion = {
  text: '5 * 2 = ？',
  choices: ['5','10','20'],
  correct: 1
};
let brianChosen = -1;
let brianFeedbackTimer = 0;
let brianFrame = 0;
let brianFrameCount = 0;
const brianFrameDelay = 10;



function preload() {
  spriteSheetStay = loadImage('Patrick/stay/stay.png');
  spriteSheetWalk = loadImage('Patrick/walk/walk.png');
  spriteSheetJump = loadImage('Patrick/jump/jump.png');
  spriteSheetHit = loadImage('Patrick/hit/hit.png');
  spriteSheetWeapon = loadImage('Patrick/hit/hit--.png');
  // 嘗試載入 cirno 精靈圖，如果不存在會使用程式產生的佔位圖
  cirnoSprite = loadImage('cirno/cirno.png', () => {
    cirnoLoaded = true;
  }, () => {
    cirnoLoaded = false;
  });
  // 載入 Brian 精靈圖（brian/brian.png），若不存在會使用程式產生的佔位圖
  brianSprite = loadImage('brian/brian.png', () => {
    brianLoaded = true;
  }, () => {
    brianLoaded = false;
  });
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  characterX = width / 2;
  characterBaseY = height / 2;
  characterY = characterBaseY;
  // Cirno 位置（固定在場景右側，靠近角色右邊）
  cirnoX = min(width - 100, characterX + 200);
  cirnoY = characterBaseY;
  // Brian 位置（固定在場景左側，靠近角色左邊）
  brianX = max(100, characterX - 200);
  brianY = characterBaseY;
}

function draw() {
  background('#bde0fe');

  // 繪製 Cirno（固定站立，不動）
  // 使用 spritesheet 的第一幀作為靜止圖，如果沒有檔案則產生佔位圖
  // Cirno 動畫：每隔 cirnoFrameDelay 幀切換下一格（固定在原地，但會擺動幀）
  cirnoFrameCount++;
  if (cirnoFrameCount >= cirnoFrameDelay) {
    cirnoFrameCount = 0;
    cirnoFrame = (cirnoFrame + 1) % cirnoTotalFrames;
  }

  push();
  translate(cirnoX, cirnoY);
  let cfw = cirnoSpriteW / cirnoTotalFrames;
  let srcXc = cirnoFrame * cfw; // 目前顯示的格
  let ddw = (cfw) * scaleFactor;
  let ddh = cirnoSpriteH * scaleFactor;
  translate(-ddw / 2, -ddh / 2);
  if (cirnoLoaded && cirnoSprite && cirnoSprite.width === cirnoSpriteW && cirnoSprite.height === cirnoSpriteH) {
    image(cirnoSprite, 0, 0, ddw, ddh, srcXc, 0, cfw, cirnoSpriteH);
  } else {
    // 使用一次性生成的佔位 sprite（六格彩色條）
    if (!cirnoPlaceholder) {
      cirnoPlaceholder = createGraphics(cirnoSpriteW, cirnoSpriteH);
      for (let i = 0; i < cirnoTotalFrames; i++) {
        cirnoPlaceholder.noStroke();
        cirnoPlaceholder.fill((i * 40) % 255, 150, 200);
        cirnoPlaceholder.rect(i * (cirnoSpriteW / cirnoTotalFrames), 0, cirnoSpriteW / cirnoTotalFrames, cirnoSpriteH);
      }
    }
    // 取出當前幀的區塊並繪製
    let g = createGraphics(cfw, cirnoSpriteH);
    g.image(cirnoPlaceholder, 0, 0, cfw, cirnoSpriteH, cirnoFrame * cfw, 0, cfw, cirnoSpriteH);
    image(g, 0, 0, ddw, ddh);
  }
  pop();

  // 繪製 Brian（左側，固定不動，播放 3 幀動畫）
  brianFrameCount++;
  if (brianFrameCount >= brianFrameDelay) {
    brianFrameCount = 0;
    brianFrame = (brianFrame + 1) % brianTotalFrames;
  }
  push();
  // 設為中心繪製，方便鏡像處理
  translate(brianX, brianY);
  let bfw = brianSpriteW / brianTotalFrames;
  let bsx = brianFrame * bfw;
  let bdw = bfw * scaleFactor;
  let bdh = brianSpriteH * scaleFactor;
  // 若玩家在 Brian 的左邊，對 Brian 產生鏡像（面向玩家）
  if (characterX < brianX) {
    scale(-1, 1);
  }
  imageMode(CENTER);
  if (brianLoaded && brianSprite && brianSprite.width === brianSpriteW && brianSprite.height === brianSpriteH) {
    image(brianSprite, 0, 0, bdw, bdh, bsx, 0, bfw, brianSpriteH);
  } else {
    if (!brianPlaceholder) {
      brianPlaceholder = createGraphics(brianSpriteW, brianSpriteH);
      for (let i = 0; i < brianTotalFrames; i++) {
        brianPlaceholder.noStroke();
        brianPlaceholder.fill(100 + i * 50, 180, 150);
        brianPlaceholder.rect(i * (brianSpriteW / brianTotalFrames), 0, brianSpriteW / brianTotalFrames, brianSpriteH);
      }
    }
    // 切出當前幀並以中心模式繪製
    let bg = createGraphics(bfw, brianSpriteH);
    bg.image(brianPlaceholder, 0, 0, bfw, brianSpriteH, brianFrame * bfw, 0, bfw, brianSpriteH);
    image(bg, 0, 0, bdw, bdh);
  }
  pop();


  // 更新和繪製武器
  for (let i = weapons.length - 1; i >= 0; i--) {
    let weapon = weapons[i];
    weapon.x += weapon.vx;
    weapon.frameCount++;
    if (weapon.frameCount >= frameDelayWeapon) {
      weapon.frameCount = 0;
      weapon.currentFrame++;
    }

    // 如果武器超出視窗或動畫完成，移除
    if (weapon.x > width || weapon.x < 0 || weapon.currentFrame >= 15) {
      weapons.splice(i, 1);
      continue;
    }

    // 繪製武器
    drawWeapon(weapon);
  }

  // 處理跳躍的物理
  if (isJumping) {
    jumpVelocity += gravity;
    characterY += jumpVelocity;
    
    // 檢查是否落地
    if (characterY >= characterBaseY) {
      characterY = characterBaseY;
      isJumping = false;
      jumpVelocity = 0;
      if (state === 'jump') {
        state = 'stay';
        currentFrame = 0;
        frameCount = 0;
      }
    }
  }

  // 根據按下的鍵來決定移動和狀態
  let isMoving = false;
  if (keysPressed['d'] || keysPressed['D']) {
    if (state !== 'hit' && !isAttacking) {
      characterX += moveSpeed;
      direction = 1;
      if (state === 'stay' || state === 'walk') {
        state = 'walk';
      }
      isMoving = true;
    }
  }
  if (keysPressed['a'] || keysPressed['A']) {
    if (state !== 'hit' && !isAttacking) {
      characterX -= moveSpeed;
      direction = -1;
      if (state === 'stay' || state === 'walk') {
        state = 'walk';
      }
      isMoving = true;
    }
  }

  // 處理跳躍
  if ((keysPressed['w'] || keysPressed['W']) && !isJumping && state !== 'jump' && state !== 'hit' && !isAttacking) {
    isJumping = true;
    jumpVelocity = -jumpPower;
    state = 'jump';
    currentFrame = 0;
    frameCount = 0;
  }

  // 如果沒有移動，回到靜止狀態（但跳躍中除外）
  if (!isMoving && state === 'walk' && !isJumping) {
    state = 'stay';
    currentFrame = 0;
    frameCount = 0;
  }

  // 限制角色在視窗範圍內
  characterX = constrain(characterX, 50, width - 50);

  // 根據狀態選擇精靈圖和幀數
  let spriteSheet, totalFrames, frameWidth, frameHeight, frameDelay;

  if (state === 'hit') {
    spriteSheet = spriteSheetHit;
    totalFrames = 5;
    frameWidth = 190 / 5;  // 38
    frameHeight = 48;
    frameDelay = frameDelayHit;
  } else if (state === 'jump') {
    spriteSheet = spriteSheetJump;
    totalFrames = 8;
    frameWidth = 347 / 8;  // 43.375
    frameHeight = 50;
    frameDelay = frameDelayJump;
  } else if (state === 'walk') {
    spriteSheet = spriteSheetWalk;
    totalFrames = 10;
    frameWidth = 395 / 10;  // 39.5
    frameHeight = 50;
    frameDelay = frameDelayWalk;
  } else {
    spriteSheet = spriteSheetStay;
    totalFrames = 5;
    frameWidth = 175 / 5;  // 35
    frameHeight = 49;
    frameDelay = frameDelayStay;
  }

  // 控制動畫撥放速度
  frameCount++;
  if (frameCount >= frameDelay) {
    frameCount = 0;
    currentFrame = (currentFrame + 1) % totalFrames;
    
    // 檢查攻擊動畫是否完成
    if (state === 'hit' && currentFrame === 0) {
      isAttacking = false;
      // 產生武器
      let weapon = {
        x: characterX,
        y: characterY,
        vx: direction * weaponSpeed,
        currentFrame: 0,
        frameCount: 0
      };
      weapons.push(weapon);
      state = 'stay';
    }
  }

  // 計算當前幀的來源 X 位置
  let srcX = currentFrame * frameWidth;

  // 放大後的目標尺寸
  let dw = frameWidth * scaleFactor;
  let dh = frameHeight * scaleFactor;

  // 繪製角色
  push();
  translate(characterX, characterY);
  if (direction === -1) {
    // 向左時翻轉
    scale(-1, 1);
  }
  translate(-dw / 2, -dh / 2);

  if (spriteSheet) {
    image(spriteSheet, 0, 0, dw, dh, srcX, 0, frameWidth, frameHeight);
  }
  pop();

  // 檢查玩家是否接近 Cirno，若接近則觸發問答（不會阻擋玩家移動）
  // 支援重複觸發：玩家離開到一定距離後可重置
  let d = dist(characterX, characterY, cirnoX, cirnoY);
  if (d < 120) {
    if (!cirnoDialogActive && !cirnoAsked) {
      cirnoDialogActive = true;
      cirnoAsked = true;
      cirnoFeedbackTimer = 0;
      cirnoChosen = -1;
    }
  } else if (d > 160) {
    // 玩家已離開一定距離，允許再次觸發問答
    cirnoAsked = false;
  }

  // 畫出問答 UI（若啟動） — 放在 Cirno 頭上方
  if (cirnoDialogActive) {
    // 計算 Cirno 顯示尺寸以便定位對話框
    let cfw = cirnoSpriteW / cirnoTotalFrames;
    let ddw = (cfw) * scaleFactor;
    let ddh = cirnoSpriteH * scaleFactor;

    let boxW = 260;
    let boxH = 90;
    let boxX = constrain(cirnoX - boxW / 2, 8, width - boxW - 8);
    let boxY = cirnoY - ddh / 2 - boxH - 12;

    push();
    rectMode(CORNER);
    fill(0, 0, 0, 180);
    rect(boxX, boxY, boxW, boxH, 8);
    fill(255);
    textSize(16);
    textAlign(LEFT, TOP);
    text(cirnoQuestion.text, boxX + 8, boxY + 8);

    textSize(14);
    for (let i = 0; i < cirnoQuestion.choices.length; i++) {
      let t = (i + 1) + '. ' + cirnoQuestion.choices[i];
      let y = boxY + 34 + i * 20;
      text(t, boxX + 12, y);
    }

    textSize(12);
    textAlign(RIGHT, BOTTOM);
    text('按 1/2/3 選擇答案', boxX + boxW - 8, boxY + boxH - 6);

    // 顯示回饋文字（放在對話框內底部）
    if (cirnoChosen >= 0) {
      let correct = (cirnoChosen === cirnoQuestion.correct);
      fill(correct ? 'lightgreen' : 'pink');
      textSize(16);
      textAlign(CENTER, CENTER);
      text(correct ? '回答正確！' : '回答錯誤', boxX + boxW / 2, boxY + boxH - 28);
    }

    pop();

    // 關閉機制：若已選擇 兩秒後自動關閉
    if (cirnoChosen >= 0) {
      if (cirnoFeedbackTimer === 0) cirnoFeedbackTimer = millis();
      if (millis() - cirnoFeedbackTimer > 2000) {
        cirnoDialogActive = false;
      }
    }
  }

  // 檢查玩家是否接近 Brian，若接近則觸發問答（不會阻擋玩家移動），支援重複觸發
  let db = dist(characterX, characterY, brianX, brianY);
  if (db < 120) {
    if (!brianDialogActive && !brianAsked) {
      brianDialogActive = true;
      brianAsked = true;
      brianFeedbackTimer = 0;
      brianChosen = -1;
    }
  } else if (db > 160) {
    brianAsked = false;
  }

  // 畫出 Brian 的問答 UI（若啟動） — 放在 Brian 頭上方
  if (brianDialogActive) {
    let bfw = brianSpriteW / brianTotalFrames;
    let bdw = bfw * scaleFactor;
    let bdh = brianSpriteH * scaleFactor;

    let boxW = 280;
    let boxH = 110;
    let boxX = constrain(brianX - boxW / 2, 8, width - boxW - 8);
    let boxY = brianY - bdh / 2 - boxH - 12;

    push();
    rectMode(CORNER);
    fill(0, 0, 0, 180);
    rect(boxX, boxY, boxW, boxH, 8);
    fill(255);
    textSize(16);
    textAlign(LEFT, TOP);
    text(brianQuestion.text, boxX + 8, boxY + 8);

    textSize(14);
    for (let i = 0; i < brianQuestion.choices.length; i++) {
      let t = (i + 1) + '. ' + brianQuestion.choices[i];
      let y = boxY + 36 + i * 22;
      text(t, boxX + 12, y);
    }

    textSize(12);
    textAlign(RIGHT, BOTTOM);
    text('按 1/2/3 選擇答案', boxX + boxW - 8, boxY + boxH - 6);

    // 顯示回饋文字（放在對話框內底部）
    if (brianChosen >= 0) {
      let correct = (brianChosen === brianQuestion.correct);
      fill(correct ? 'lightgreen' : 'pink');
      textSize(16);
      textAlign(CENTER, CENTER);
      text(correct ? '回答正確！' : '回答錯誤', boxX + boxW / 2, boxY + boxH - 28);
    }

    pop();

    // 關閉機制：若已選擇 兩秒後自動關閉
    if (brianChosen >= 0) {
      if (brianFeedbackTimer === 0) brianFeedbackTimer = millis();
      if (millis() - brianFeedbackTimer > 2000) {
        brianDialogActive = false;
      }
    }
  }
}

function keyPressed() {
  // 若任一問答介面開啟，只截取數字選擇鍵並送給該角色（或最近的一個），不阻擋移動
  if (cirnoDialogActive || brianDialogActive) {
    if (key === '1' || key === '2' || key === '3') {
      let chosen = int(key) - 1;
      if (cirnoDialogActive && !brianDialogActive) {
        cirnoChosen = chosen;
        cirnoFeedbackTimer = millis();
      } else if (brianDialogActive && !cirnoDialogActive) {
        brianChosen = chosen;
        brianFeedbackTimer = millis();
      } else {
        // 若兩個都開啟，送給距離較近者
        let dCir = dist(characterX, characterY, cirnoX, cirnoY);
        let dBri = dist(characterX, characterY, brianX, brianY);
        if (dCir <= dBri) {
          cirnoChosen = chosen;
          cirnoFeedbackTimer = millis();
        } else {
          brianChosen = chosen;
          brianFeedbackTimer = millis();
        }
      }
      return false;
    }
    // 其他鍵仍然照常處理
  }

  keysPressed[key] = true;
  
  // 處理空白鍵攻擊
  if (key === ' ' && !isAttacking && state !== 'hit') {
    isAttacking = true;
    state = 'hit';
    currentFrame = 0;
    frameCount = 0;
    return false;
  }
  
  // 防止 W 鍵在瀏覽器中觸發默認行為
  if (key === 'w' || key === 'W') {
    return false;
  }
}

function keyReleased() {
  keysPressed[key] = false;
  return false;
}

function drawWeapon(weapon) {
  let frameWidth = 310 / 15;  // 20.67
  let frameHeight = 16;
  let srcX = weapon.currentFrame * frameWidth;
  
  let dw = frameWidth * scaleFactor;
  let dh = frameHeight * scaleFactor;
  
  push();
  translate(weapon.x, weapon.y);
  if (weapon.vx < 0) {
    // 向左時翻轉
    scale(-1, 1);
  }
  translate(-dw / 2, -dh / 2);
  
  if (spriteSheetWeapon) {
    image(spriteSheetWeapon, 0, 0, dw, dh, srcX, 0, frameWidth, frameHeight);
  }
  pop();
}



function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

