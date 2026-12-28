/* =========================================================
   Новогодний снег (как на сайте Раковар64, без наклона телефона):
   мелкие снежинки падают сверху вниз, на ПК слегка тянутся за мышкой,
   при прокрутке «отстают». Не мешает кликам, останавливается
   в фоновой вкладке, выключается при «уменьшении движения».
   Чтобы убрать снег после праздников — удалите подключение
   js/snow.js в index.html.
   ========================================================= */
(function () {
    var reduced = false;
    try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduced) return;

    function start() {
        var cv = document.createElement('canvas');
        cv.setAttribute('aria-hidden', 'true');
        cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:150;opacity:0;transition:opacity 1.5s ease';
        document.body.appendChild(cv);
        var ctx = cv.getContext('2d'); if (!ctx) return;
        var W = 0, H = 0, DPR = 1, flakes = [], sprites = [], wind = 0, windT = 0,
            lastY = window.scrollY || 0, scrollV = 0, raf = 0, last = 0, mouseW = 0, tMouseW = 0;

        window.addEventListener('mousemove', function (e) {
            if (W) tMouseW = ((e.clientX / W) - 0.5) * 36;
        }, { passive: true });

        // мелкие неровные снежинки, как крупа
        function sprite(r) {
            var d = Math.ceil(r * 2 + 3), s = document.createElement('canvas');
            s.width = s.height = d * DPR;
            var c = s.getContext('2d'); c.scale(DPR, DPR); c.fillStyle = 'rgba(232,235,238,1)';
            for (var k = 0; k < 3; k++) {
                c.beginPath();
                c.arc(d / 2 + (Math.random() - .5) * r * .7, d / 2 + (Math.random() - .5) * r * .7, r * (.55 + Math.random() * .35), 0, 6.2832);
                c.fill();
            }
            return { img: s, d: d };
        }
        function makeSprites() {
            sprites = [];
            for (var i = 0; i < 9; i++) sprites.push(sprite(.75 + (i % 3) * .45 + Math.random() * .2));
        }
        function flake(x, y) {
            var z = Math.random();
            return { x: x, y: y, z: z, s: sprites[Math.min(8, Math.floor(z * 9))], v: 22 + z * 34 + Math.random() * 8,
                sw: 6 + Math.random() * 14, ph: Math.random() * 6.28, fr: .5 + Math.random() * .9, a: .45 + z * .5 };
        }
        function resize() {
            DPR = Math.min(window.devicePixelRatio || 1, 2);
            W = window.innerWidth; H = window.innerHeight;
            cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
            ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
            makeSprites();
            var n = Math.round(Math.min(W < 700 ? 40 : 70, W * H / (W < 700 ? 7000 : 16000)));
            flakes.length = 0;
            for (var i = 0; i < n; i++) flakes.push(flake(Math.random() * W, Math.random() * H));
        }
        function frame(t) {
            raf = requestAnimationFrame(frame);
            var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
            mouseW += (tMouseW - mouseW) * Math.min(1, dt * 1.5);
            windT += dt;
            wind = Math.sin(windT * .13) * 12 + Math.sin(windT * .41) * 5 + mouseW;
            var y = window.scrollY || 0; scrollV += ((y - lastY) - scrollV) * .2; lastY = y;
            ctx.clearRect(0, 0, W, H);
            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.ph += f.fr * dt;
                f.x += (-Math.sin(f.ph) * f.sw + wind * (.4 + f.z)) * dt;
                f.y += f.v * dt - scrollV * (.1 + f.z * .3);
                if (f.x < -30 || f.x > W + 30 || f.y < -60 || f.y > H + 30) {
                    flakes[i] = flake(Math.random() * W, -20); continue;
                }
                ctx.globalAlpha = f.a;
                var h = f.s.d / 2;
                ctx.drawImage(f.s.img, f.x - h, f.y - h, f.s.d, f.s.d);
            }
            ctx.globalAlpha = 1;
        }
        var rt;
        window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 200); });
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
            else if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
        });
        resize(); raf = requestAnimationFrame(frame);
        setTimeout(function () { cv.style.opacity = '1'; }, 300);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
