// --- 核心工具 ---
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function triggerAnimation(imgId, animName) {
    const el = document.getElementById(imgId);
    el.style.animation = 'none';
    void el.offsetWidth; // 觸發重繪
    el.style.animation = animName;
}

async function typeText(element, text, speed = 50) {
    element.innerHTML = "";
    for (let char of text) {
        element.innerHTML += char === '\n' ? '<br>' : char;
        await sleep(speed);
    }
}

function logMsg(msg) {
    const logEl = document.getElementById('log');
    logEl.innerHTML += `<div>> ${msg}</div>`;
    logEl.scrollTop = logEl.scrollHeight;
}

// --- 遊戲狀態 ---
const state = {
    player: { hp: 150, maxHp: 150, baseAtk: 700 },
    boss: { hp: 10000, maxHp: 10000, baseAtk: 35 },
    cooldowns: { skill2: 0, skill3: 0 },
    bossStunned: false,
    gameOver: false,
    images: {
        player: 'https://raw.githubusercontent.com/jeff0913-star/2D/main/%E6%81%A9-removebg-preview.png',
        boss: 'https://raw.githubusercontent.com/jeff0913-star/2D/main/%E4%B8%8B-removebg-preview.png'
    }
};

// --- 開場邏輯 ---
window.onload = async () => {
    const pImg = document.getElementById('prologue-img');
    const pText = document.getElementById('prologue-text');
    
    // 索龍登場
    pImg.src = state.images.player;
    pImg.style.boxShadow = '0 0 30px #0f0';
    pImg.style.transform = 'scaleX(-1)';
    await typeText(pText, "系統監測中...\n開發者「索龍」正在進行核心代碼重構。");
    await sleep(1500);

    // 五條悟入侵
    pImg.style.opacity = 0;
    await sleep(500);
    pImg.src = state.images.boss;
    pImg.style.boxShadow = '0 0 40px red';
    pImg.style.transform = 'scaleX(1)';
    pImg.style.opacity = 1;

    await typeText(pText, "【FATAL ERROR】偵測到未知進程入侵！\n『虛式：茈。』\n代碼世界正在崩解...", 40);
    await sleep(2000);

    document.getElementById('prologue-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'flex';
    logMsg("環境初始化完成。戰鬥開始。");
    updateUI();
};

// --- 戰鬥邏輯 ---
function updateUI() {
    document.getElementById('player-hp-bar').style.width = `${(state.player.hp / state.player.maxHp) * 100}%`;
    document.getElementById('player-hp-text').innerText = `${Math.ceil(state.player.hp)} / ${state.player.maxHp}`;
    document.getElementById('boss-hp-bar').style.width = `${(state.boss.hp / state.boss.maxHp) * 100}%`;
    document.getElementById('boss-hp-text').innerText = `${Math.ceil(state.boss.hp)} / ${state.boss.maxHp}`;

    document.getElementById('btn-2').innerText = `sudo rm -rf / [CD:${state.cooldowns.skill2}]`;
    document.getElementById('btn-2').disabled = state.cooldowns.skill2 > 0;
    document.getElementById('btn-3').innerText = `Ctrl+C (Stun) [CD:${state.cooldowns.skill3}]`;
    document.getElementById('btn-3').disabled = state.cooldowns.skill3 > 0;
}

async function playActionAnimation(attacker, defender) {
    const isMobile = window.innerWidth <= 768;
    const dash = isMobile ? 
        (attacker === 'player' ? 'p-dash-mobile 0.4s' : 'b-dash-mobile 0.4s') : 
        (attacker === 'player' ? 'p-dash-pc 0.4s' : 'b-dash-pc 0.4s');
    
    triggerAnimation(`${attacker}-img`, dash);
    await sleep(200);
    triggerAnimation(`${defender}-img`, defender === 'player' ? 'glitch-p 0.5s' : 'glitch-b 0.5s');
    await sleep(400);
}

async function playerAction(id) {
    if (state.gameOver) return;
    document.querySelectorAll('#controls button').forEach(b => b.disabled = true);

    let dmg = 0;
    if (id === 1) {
        dmg = 700 + Math.random() * 50;
        logMsg(`你執行了 std::attack()，輸出 ${Math.floor(dmg)} 單位傷害。`);
        await playActionAnimation('player', 'boss');
    } else if (id === 2) {
        dmg = 1800;
        state.cooldowns.skill2 = 3; // 實際上扣掉回合後是冷卻2回合
        logMsg(`<span style="color:red">你使用了 sudo rm -rf / ！強制刪除目標數據 1800 點！</span>`);
        await playActionAnimation('player', 'boss');
    } else if (id === 3) {
        dmg = 150;
        state.bossStunned = true;
        state.cooldowns.skill3 = 4;
        logMsg(`Ctrl+C 中斷信號發出！五條悟的執行緒暫時掛起。`);
        await playActionAnimation('player', 'boss');
    } else if (id === 4) {
        state.player.hp = Math.min(state.player.maxHp, state.player.hp + 60);
        logMsg(`執行 debug_heal()，修復了 60 點 HP 損毀。`);
        await sleep(500);
    }

    state.boss.hp -= dmg;
    updateUI();
    if (await checkEnd()) return;

    await sleep(800);
    await bossTurn();
}

async function bossTurn() {
    if (state.bossStunned) {
        logMsg(`五條悟正在嘗試重啟進程... 這一回合無法行動。`);
        state.bossStunned = false;
    } else {
        const dmg = 35 + Math.random() * 10;
        logMsg(`五條悟釋放了【無下限】，造成 ${Math.floor(dmg)} 點干擾傷害。`);
        await playActionAnimation('boss', 'player');
        state.player.hp -= dmg;
    }

    if (state.cooldowns.skill2 > 0) state.cooldowns.skill2--;
    if (state.cooldowns.skill3 > 0) state.cooldowns.skill3--;
    
    updateUI();
    if (!(await checkEnd())) {
        document.querySelectorAll('#controls button').forEach(b => b.disabled = false);
        updateUI();
    }
}

async function checkEnd() {
    if (state.boss.hp <= 0 || state.player.hp <= 0) {
        state.gameOver = true;
        const loser = state.player.hp <= 0 ? 'player' : 'boss';
        triggerAnimation(`${loser}-img`, loser === 'player' ? 'die-p 2s forwards' : 'die-b 2s forwards');
        logMsg(loser === 'player' ? "【SYSTEM FATAL】開發者索龍已被抹除。" : "【SUCCESS】五條悟進程已終止。");
        return true;
    }
    return false;
}