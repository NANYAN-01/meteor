/*=====================================================================
   script.js   ——   流星雨 + 星空 + Aries星盘
=====================================================================*/

document.addEventListener('DOMContentLoaded', function () {
    // ------------------------------------------------- 画布设置
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // ------------------------------------------------- 流星雨
    const meteors = [];
    const METEOR_COUNT = 20;

    function createMeteor() {
        return {
            x: Math.random() * canvas.width,
            y: 0,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 5 + 2,
            tailLength: Math.random() * 100 + 50,
            color: `hsla(${Math.random() * 60 + 200},100%,70%,1)` // 仍沿用蓝色调的流星
        };
    }

    for (let i = 0; i < METEOR_COUNT; i++) {
        const m = createMeteor();
        m.y = Math.random() * canvas.height;
        meteors.push(m);
    }

    function drawMeteor(m) {
        const grad = ctx.createLinearGradient(
            m.x, m.y,
            m.x - m.tailLength, m.y + m.tailLength
        );
        grad.addColorStop(0, m.color);
        grad.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.tailLength, m.y + m.tailLength);
        ctx.strokeStyle = grad;
        ctx.lineWidth = m.size;
        ctx.stroke();

        // 头部小圆点
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
    }

    function updateMeteors() {
        for (let i = 0; i < meteors.length; i++) {
            meteors[i].x -= meteors[i].speed;
            meteors[i].y += meteors[i].speed;
            if (meteors[i].x < 0 || meteors[i].y > canvas.height) {
                meteors[i] = createMeteor();
            }
        }
    }

    // ------------------------------------------------- 星空背景
    const stars = [];
    const STAR_COUNT = 200;
    for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2,
            blinkSpeed: Math.random() * 0.05,
            brightness: Math.random()
        });
    }

    function drawStars() {
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.brightness += s.blinkSpeed;
            if (s.brightness > 1 || s.brightness < 0) s.blinkSpeed = -s.blinkSpeed;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${0.5 + s.brightness * 0.5})`;
            ctx.fill();
        }
    }

    // ------------------------------------------------- ★ Aries星盘 ★
    /**
     * Aries
     *   - 颜色：暖红（火）系
     *   - 坐标系：相对坐标，范围 [-1, 1]，左负右正，上负下正
     */
    function drawAries() {
        // 1️⃣ 画布中心（稍偏上，防止被文字遮挡）
        const cx = canvas.width / 2;
        const cy = canvas.height / 3;
        const scale = Math.min(canvas.width, canvas.height) * 0.22; // 大小因屏幕自适应

        // 2️⃣ 主要恒星（相对坐标）
        // 参考星表：α Ari (Hamal)、β Ari (Sheratan)、γ Ari (Mesarthim)、δ Ari (Botein)…
        const stars = [
            //   x       y        名称（中文/英文）                半径（像素）
            {x: -0.60, y: -0.20, name: "α Ari\nHamal", size: 3.6},
            {x: -0.40, y: -0.10, name: "β Ari\nSheratan", size: 3.2},
            {x: -0.20, y:  0.00, name: "γ Ari\nMesarthim", size: 3.2},
            {x:  0.00, y:  0.10, name: "δ Ari\nBotein", size: 3.0},
            {x:  0.20, y:  0.20, name: "ε Ari\n10 Arietis", size: 2.6},
            {x:  0.40, y:  0.30, name: "ζ Ari\n41 Arietis", size: 2.4},
            // 下面两颗用来模拟“羊角”——稍微向外延伸的两颗星
            {x: -0.30, y: -0.40, name: "λ Ari", size: 2.2},
            {x:  0.30, y:  0.40, name: "μ Ari", size: 2.2}
        ];

        // 3️⃣ 连线（绘制星座的 “V” 形与两只“羊角”）
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], // 主体 “V”
            [0, 6],    // 左上角羊角
            [5, 7]     // 右下角羊角
        ];

        // ---- 绘制星光光晕（暖红渐变）----
        stars.forEach(star => {
            const x = cx + star.x * scale;
            const y = cy + star.y * scale;

            // 光晕
            const halo = ctx.createRadialGradient(x, y, 0, x, y, star.size * 6);
            halo.addColorStop(0, 'rgba(255,99,71,0.8)');   // 番茄红
            halo.addColorStop(0.5, 'rgba(255,99,71,0.3)');
            halo.addColorStop(1, 'rgba(255,99,71,0)');

            ctx.beginPath();
            ctx.fillStyle = halo;
            ctx.arc(x, y, star.size * 6, 0, Math.PI * 2);
            ctx.fill();

            // 恒星本体（白色）
            ctx.beginPath();
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.arc(x, y, star.size, 0, Math.PI * 2);
            ctx.fill();

            // 星名（如果有）
            if (star.name) {
                ctx.font = '13px Arial';
                ctx.fillStyle = 'rgba(255,99,71,0.9)';
                ctx.textAlign = 'left';
                ctx.fillText(star.name, x + star.size + 4, y - star.size - 4);
            }
        });

        // ---- 绘制连线 ----
        ctx.strokeStyle = 'rgba(255,99,71,0.4)'; // 半透明暖红
        ctx.lineWidth = 1.6;
        connections.forEach(pair => {
            const [i, j] = pair;
            const si = stars[i];
            const sj = stars[j];
            ctx.beginPath();
            ctx.moveTo(cx + si.x * scale, cy + si.y * scale);
            ctx.lineTo(cx + sj.x * scale, cy + sj.y * scale);
            ctx.stroke();
        });

        // ---- 标题 ----
        ctx.font = 'bold 22px Arial';
        ctx.fillStyle = 'rgba(255,99,71,0.8)';
        ctx.textAlign = 'center';
        ctx.fillText('Aries（白羊座）', cx, cy + scale + 35);

        // ---- 随机闪烁的小星星（提升活泼感）----
        stars.forEach(star => {
            if (Math.random() > 0.985) {   // 稍低频率的“闪”
                const x = cx + star.x * scale;
                const y = cy + star.y * scale;
                ctx.beginPath();
                ctx.arc(x, y, star.size * 2, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,1)';
                ctx.fill();
            }
        });
    }

    // ------------------------------------------------- 动画循环
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawStars();      // 背景星空
        drawAries();      // ★ 白羊座星盘（替换原来的 drawCancer / drawAquarius）
        meteors.forEach(drawMeteor);
        updateMeteors();

        requestAnimationFrame(animate);
    }
    animate();

    // ------------------------------------------------- 文字逐字显现（不变）
const messages = [
    "没想到我会以这种方式发消息给你吧，\n嘿嘿不愧是我",
    "是不是突然发现白天也看到流星雨啦\n而且，还是独属于你的流星雨！",
    "小鱼小鱼🐟不要打瞌睡\n醒醒醒醒，起来摇晃下脑袋~",
    "去，骑到策划头上去，\n勇敢小鱼🐟\n不怕困难！",
    "haha一句话，\n小鱼🐟请开心！！！"
];
    let curIdx = 0;
    const msgEl = document.getElementById('message');

    function typeMessage(txt, i = 0) {
        if (i < txt.length) {
            msgEl.textContent = txt.substring(0, i + 1);
            setTimeout(() => typeMessage(txt, i + 1), 100);
        } else {
            setTimeout(() => {
                curIdx = (curIdx + 1) % messages.length;
                msgEl.textContent = '';
                typeMessage(messages[curIdx]);
            }, 3000);
        }
    }
    typeMessage(messages[0]);
});
