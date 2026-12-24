// Page chrome for one building viewer: canvas on the left, build-details panel on the right.
export function shell(back = '../../index.html', label = 'All mission buildings', extra = '') {
  const css = document.createElement('style')
  css.textContent = `html,body{margin:0;height:100%;background:#10130f;color:#e8e2d0;font:14px/1.45 system-ui,sans-serif;overflow:hidden}
canvas{position:fixed;left:0;top:0;width:calc(100% - 340px);height:100%;display:block;outline:0}
#panel{position:fixed;right:0;top:0;bottom:0;width:340px;box-sizing:border-box;overflow:auto;background:#161a14;border-left:1px solid #ffffff22;padding:.9rem 1rem}
#panel h1{font-size:1.15rem;margin:.2rem 0 .1rem}#panel h2{font-size:.78rem;letter-spacing:.09em;text-transform:uppercase;color:#d8b25a;margin:1.1rem 0 .35rem}
#panel a{color:#e6c26b}#sub{color:#a9b3a0;font-size:.85rem}table{width:100%;border-collapse:collapse;font-size:.85rem}td{padding:.18rem 0;border-bottom:1px solid #ffffff12}td:last-child{text-align:right;color:#f3ecd2}
ul{margin:.1rem 0;padding-left:1.1rem;font-size:.85rem}li.done::marker{content:"\\2713  ";color:#7fc27a}li:not(.done){color:#c9b98e}
kbd{background:#2a2f26;border:1px solid #555;border-radius:3px;padding:0 .3em;font-size:.75rem}label{display:block;font-size:.85rem;margin:.15rem 0}
button{background:#2a3024;color:#f1e8c8;border:1px solid #6b6a45;border-radius:3px;padding:.25rem .55rem;margin:.12rem .15rem .12rem 0;cursor:pointer}button:hover{background:#3a4230}button.on{background:#8a6a2a;border-color:#d8b25a}.note{color:#a9b3a0;font-size:.8rem;margin:.2rem 0}
.bare #panel,.bare #pos{display:none}.bare canvas{width:100%}
#banner{display:none;position:fixed;left:calc(50% - 170px);top:1rem;transform:translateX(-50%);background:#a2321fdd;padding:.4rem 1rem;border-radius:3px;font-weight:700;letter-spacing:.06em}
#pos{position:fixed;left:1rem;bottom:1rem;color:#cdd;background:#0008;padding:.2rem .5rem;border-radius:3px;font-size:.8rem}
#load{position:fixed;inset:0;display:grid;place-items:center;font-size:1.2rem;background:#10130f;z-index:5}`
  document.head.appendChild(css)
  document.body.insertAdjacentHTML('beforeend', `<canvas id="c" tabindex="0"></canvas><div id="load">Building it…</div><div id="banner">CAMERA LOCKED · mission area</div><div id="pos"></div>
<div id="panel"><a href="${back}">&larr; ${label}</a><h1 id="title"></h1><div id="sub"></div>${extra}
<h2>Camera</h2><button data-mode="orbit">Orbit</button><button data-mode="walk">Walk inside</button><button data-mode="game">Game camera</button> <kbd>V</kbd><div id="mode" class="note"></div><div id="views"></div>
<h2>Light and doors</h2><button id="timebtn">Time: <span id="time"></span> <kbd>T</kbd></button><button id="doorbtn">Open / close all doors <kbd>E</kbd></button>
<h2>Show</h2><label><input type="checkbox" id="cutbox"> Cut the walls low (floor plan) <kbd>C</kbd></label><div id="toggles"></div><label><input type="checkbox" id="lockon" checked> Game camera locks in the mission zone</label><label><input type="checkbox" id="fxbox"> Soft shading (turn off if it runs slowly)</label>
<h2>Size</h2><table id="facts"></table><h2>What is built</h2><ul id="parts"></ul><h2>Build checklist</h2><ul id="todo"></ul></div>`)
}
