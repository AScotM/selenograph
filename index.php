<?php
declare(strict_types=1);
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Content-Security-Policy: default-src \'self\'; style-src \'self\' https://cdn.jsdelivr.net; script-src \'self\'; img-src \'self\' data: blob:; object-src \'none\'; base-uri \'none\'; frame-ancestors \'none\'');
?>
<!doctype html>
<html lang="en" data-bs-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Selenograph | Celestial Mechanics Laboratory</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
<link rel="stylesheet" href="style.css">
<script src="app.js" defer></script>
</head>
<body>
<main class="container-fluid p-3 p-lg-4">
<header class="masthead"><div><div class="eyebrow">CELESTIAL MECHANICS / 001</div><h1>Selenograph<span>.</span></h1><p>Studies in gravity, light and orbital memory.</p></div><div class="status"><i></i><span id="status">Observatory online</span></div></header>
<div class="workspace">
<section class="observatory"><div class="stage-header"><span>LIVE ORBITAL FIELD</span><span id="clock">T + 0.0</span></div><div class="stage" id="stage"><canvas id="sky" aria-label="Animated celestial particle field"></canvas><div class="overlay"><span id="sceneName">Lunar resonance</span><small>Click the field to introduce a gravitational impulse</small></div><div class="coordinates">X / Y · NORMALIZED SPACE</div></div><div class="toolbar"><button id="pause" class="btn btn-outline-light">Pause</button><button id="reset" class="btn btn-outline-light">Regenerate</button><button id="capture" class="btn btn-outline-light">Capture PNG</button><button id="fullscreen" class="btn btn-outline-light">Fullscreen</button></div><div class="metrics"><div><small>PARTICLES</small><strong id="count">0</strong></div><div><small>FRAME RATE</small><strong id="fps">0</strong></div><div><small>MEAN SPEED</small><strong id="speed">0</strong></div><div><small>FIELD SOURCES</small><strong id="sources">0</strong></div></div></section>
<aside class="controls"><div class="eyebrow">FIELD CONFIGURATION</div><h2>Orbital parameters</h2><label for="preset">Formation</label><select id="preset" class="form-select"><option value="lunar">Lunar resonance</option><option value="binary">Binary eclipse</option><option value="nebula">Silver nebula</option><option value="rings">Saturnian rings</option><option value="chaos">Gravitational drift</option></select><div id="sliders"></div><label for="palette">Spectral palette</label><select id="palette" class="form-select"><option value="moon">Moonlight</option><option value="violet">Ultraviolet</option><option value="ice">Cryosphere</option><option value="gold">Solar dusk</option></select><div class="switches"><label><input type="checkbox" id="guides" checked> Orbital guides</label><label><input type="checkbox" id="adaptive" checked> Adaptive rendering</label><label><input type="checkbox" id="glow" checked> Luminous cores</label></div><button id="defaults" class="btn btn-outline-light w-100">Restore parameters</button><p class="note">A softened gravitational field with prescribed moving attractors. An artistic numerical model, not an astronomical ephemeris.</p></aside>
</div><footer><span>SELENOGRAPH / GENERATIVE SYSTEMS</span><span>PHP · CANVAS · BOOTSTRAP · GPLv3</span></footer>
</main></body></html>
