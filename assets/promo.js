var _0x3a5e0=["LnB6","cHotanM=","","a2s=","ZGF0YS1raW5k","KHByZWZlcnMtcmVkdWNlZC1tb3Rpb246IHJlZHVjZSk=","SEVBRA==","bm8tc3RvcmU=","RGF0ZQ==","","LQ==","0LrSr9C9","0YHQsNKT","0LzQuNC9","0YHQtdC6","0JbQsNKb0YvQvdC00LA=","0JTTmdC7INKb0LDQt9GW0YAg0LbSr9GA0ZbQvyDQttCw0YLRi9GA","0JbQsNC70pPQsNGB0Ysg4oCUIDE0OjAwLdC00LXQvQ==","0JDRj9Kb0YLQsNC70LTRiw==","MTg6MDAt0LPQtSDQtNC10LnRltC9","06nRgtGC0ZY=","0pvQsNC30ZbRgA==","0LDQu9C00LA=","0JHSr9Cz0ZbQvSAxODowMC3Qs9C1INC00LXQudGW0L0=","0JHSr9Cz0ZbQvSAxMTowMC3QtNC10L0=","0JXRgNGC0LXSoyAxMTowMC3QtNC10L0=","0JDRj9Kb0YLQsNC70LTRiw==","0LTQvQ==","0Yc=","0LzQuNC9","0YHQtdC6","0KHQutC+0YDQvg==","0JjQtNGR0YIg0YHQtdC50YfQsNGB","0J/RgNC+0LTQvtC70LbQtdC90LjQtSDigJQg0YEgMTQ6MDA=","0JfQsNCy0LXRgNGI0LXQvdC+","0JTQviAxODowMA==","0L/RgNC+0YjRkdC7","0YHQtdC50YfQsNGB","0LLQv9C10YDQtdC00Lg=","0KHQtdCz0L7QtNC90Y8g0LTQviAxODowMA==","0KHQtdCz0L7QtNC90Y8g0YEgMTE6MDA=","0JfQsNCy0YLRgNCwINGBIDExOjAw","0JfQsNCy0LXRgNGI0LXQvdC+","LnRpbGVz","ZGl2","dGlsZQ==","PGI+MDA8L2I+PGk+","PC9pPg==","MA==","","dGs=","dGs=","LmNoaXA=","c3BhbjpsYXN0LWNoaWxk","W2RhdGEtY2FwXQ==","bGl2ZQ==","b2Zm","bm9uZQ==","","MjAyNi0xMS0yMw==","MjAyNi0xMS0yNA==","MjAyNi0xMS0yNQ==","LmRheQ==","ZG9uZQ==","bGl2ZQ==","bmV4dA==","ZGF5IHJ2IGluIA==","ZW0=","LmJhcg==","ZG9uZQ==","bGl2ZQ==","bGl2ZQ==","JQ==","MA==","ZGF0YS1jYXA=","fA==","ZGF0YS1lbmQ=","MjAyNi0xMS0xNA==","MjAyNi0xMS0yMg==","LmxpbmUgaQ==","MTAwJQ==","JQ==","Z2g=","c2V0","LnJ2Om5vdCguZGF5KQ==","LS1kbA==","cw==","SW50ZXJzZWN0aW9uT2JzZXJ2ZXI=","aW4=","aW4=","MHB4IDBweCAtOCUgMHB4"],_0x2ec0a=[];
function _0x526bd(i){return _0x2ec0a[i]!==undefined?_0x2ec0a[i]:(_0x2ec0a[i]=decodeURIComponent(escape(atob(_0x3a5e0[i]))))}
!function () {
    var root = document.querySelector(_0x526bd(0x0));
    if (!root)
        return;
    document.documentElement.classList.add(_0x526bd(0x1));
    var kk = (document.documentElement.lang || _0x526bd(0x2)).indexOf(_0x526bd(0x3)) === 0, kind = root.getAttribute(_0x526bd(0x4));
    var rm = false;
    try {
        rm = matchMedia(_0x526bd(0x5)).matches;
    }
    catch (e) { }
    var off = 0;
    try {
        fetch(location.pathname, { method: _0x526bd(0x6), cache: _0x526bd(0x7) }).then(function (r) { var d = Date.parse(r.headers.get(_0x526bd(0x8)) || _0x526bd(0x9)); if (d && Math.abs(d - Date.now()) > 6e4) {
            off = d - Date.now();
            tick();
        } }).catch(function () { });
    }
    catch (e) { }
    function now() { return Date.now() + off; }
    function at(ds, min) { var p = ds.split(_0x526bd(0xa)); return Date.UTC(+p[0], +p[1] - 1, +p[2], 0, min) - 18e6; }
    var L = kk ? { d: _0x526bd(0xb), h: _0x526bd(0xc), m: _0x526bd(0xd), s: _0x526bd(0xe),
        up: _0x526bd(0xf), live: _0x526bd(0x10), next: _0x526bd(0x11), done: _0x526bd(0x12),
        until18: _0x526bd(0x13), dDone: _0x526bd(0x14), dLive: _0x526bd(0x15), dNext: _0x526bd(0x16),
        setLive: _0x526bd(0x17), setLater: _0x526bd(0x18), setTom: _0x526bd(0x19), setDone: _0x526bd(0x1a) }
        : { d: _0x526bd(0x1b), h: _0x526bd(0x1c), m: _0x526bd(0x1d), s: _0x526bd(0x1e),
            up: _0x526bd(0x1f), live: _0x526bd(0x20), next: _0x526bd(0x21), done: _0x526bd(0x22),
            until18: _0x526bd(0x23), dDone: _0x526bd(0x24), dLive: _0x526bd(0x25), dNext: _0x526bd(0x26),
            setLive: _0x526bd(0x27), setLater: _0x526bd(0x28), setTom: _0x526bd(0x29), setDone: _0x526bd(0x2a) };
    var tw = root.querySelector(_0x526bd(0x2b)), T = [];
    if (tw) {
        [L.d, L.h, L.m, L.s].forEach(function (lab) { var t = document.createElement(_0x526bd(0x2c)); t.className = _0x526bd(0x2d); t.innerHTML = _0x526bd(0x2e) + lab + _0x526bd(0x2f); tw.appendChild(t); T.push(t.firstChild); });
    }
    function z(v) { return (v < 10 ? _0x526bd(0x30) : _0x526bd(0x31)) + v; }
    function setTiles(ms) {
        if (!T.length)
            return;
        var s = Math.max(0, Math.floor(ms / 1e3)), v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
        T.forEach(function (b, i) { var x = i ? z(v[i]) : String(v[i]); if (b.textContent !== x) {
            b.textContent = x;
            if (!rm) {
                b.classList.remove(_0x526bd(0x32));
                void b.offsetWidth;
                b.classList.add(_0x526bd(0x33));
            }
        } });
    }
    var chip = root.querySelector(_0x526bd(0x34)), chipT = chip && chip.querySelector(_0x526bd(0x35)), cap = root.querySelector(_0x526bd(0x36));
    function setChip(txt, live) { if (!chip)
        return; if (chipT.textContent !== txt)
        chipT.textContent = txt; chip.classList.toggle(_0x526bd(0x37), !!live); chip.classList.toggle(_0x526bd(0x38), !live); }
    function hideTiles(h) { if (tw)
        tw.style.display = h ? _0x526bd(0x39) : _0x526bd(0x3a); }
    var GH = [_0x526bd(0x3b), _0x526bd(0x3c), _0x526bd(0x3d)], dayEls = [].slice.call(root.querySelectorAll(_0x526bd(0x3e)));
    function ghTick(n) {
        var cur = -1, nx = -1;
        GH.forEach(function (d, i) { var s = at(d, 840), e = at(d, 1080); if (n >= s && n < e)
            cur = i;
        else if (n < s && nx < 0)
            nx = i; });
        dayEls.forEach(function (el, i) {
            var s = at(GH[i], 840), e = at(GH[i], 1080), st = n >= e ? _0x526bd(0x3f) : (n >= s ? _0x526bd(0x40) : _0x526bd(0x41));
            el.className = _0x526bd(0x42) + st;
            var em = el.querySelector(_0x526bd(0x43)), bar = el.querySelector(_0x526bd(0x44));
            em.textContent = st === _0x526bd(0x45) ? L.dDone : st === _0x526bd(0x46) ? L.dLive : L.dNext;
            bar.style.width = st === _0x526bd(0x47) ? ((n - s) / (e - s) * 100).toFixed(2) + _0x526bd(0x48) : _0x526bd(0x49);
        });
        if (cur >= 0) {
            setChip(L.live, 1);
            hideTiles(0);
            setTiles(at(GH[cur], 1080) - n);
            cap && (cap.textContent = L.until18);
        }
        else if (nx >= 0) {
            setChip(nx === 0 ? L.up : L.next, 0);
            hideTiles(0);
            setTiles(at(GH[nx], 840) - n);
            cap && (cap.textContent = cap.getAttribute(_0x526bd(0x4a)).split(_0x526bd(0x4b))[nx]);
        }
        else {
            setChip(L.done, 0);
            hideTiles(1);
            cap && (cap.textContent = cap.getAttribute(_0x526bd(0x4c)));
        }
    }
    var SET0 = at(_0x526bd(0x4d), 660), SET1 = at(_0x526bd(0x4e), 1080), line = root.querySelector(_0x526bd(0x4f));
    function setTick(n) {
        if (n >= SET1) {
            setChip(L.setDone, 0);
            hideTiles(1);
            line && (line.style.width = _0x526bd(0x50));
            return;
        }
        var u = new Date(n + 18e6), m = u.getUTCHours() * 60 + u.getUTCMinutes();
        setChip(n < SET0 ? L.up : (m >= 660 && m < 1080 ? L.setLive : (m < 660 ? L.setLater : L.setTom)), n >= SET0 && m >= 660 && m < 1080);
        setTiles(SET1 - n);
        line && (line.style.width = Math.max(0, Math.min(100, (n - SET0) / (SET1 - SET0) * 100)).toFixed(2) + _0x526bd(0x51));
    }
    function tick() { var n = now(); if (kind === _0x526bd(0x52))
        ghTick(n);
    else if (kind === _0x526bd(0x53))
        setTick(n); }
    tick();
    setInterval(tick, 1e3);
    var rv = [].slice.call(root.querySelectorAll(_0x526bd(0x54)));
    rv.forEach(function (e) { var p = e.parentNode, k = [].indexOf.call(p.children, e); e.style.setProperty(_0x526bd(0x55), (Math.min(k, 6) * .15) + _0x526bd(0x56)); });
    if (rm || !(_0x526bd(0x57) in window))
        rv.forEach(function (e) { e.classList.add(_0x526bd(0x58)); });
    else {
        var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) {
            io.unobserve(x.target);
            x.target.classList.add(_0x526bd(0x59));
        } }); }, { rootMargin: _0x526bd(0x5a) });
        rv.forEach(function (e) { io.observe(e); });
    }
}();
