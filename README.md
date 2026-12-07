# Selenograph

A celestial mechanics inspired generative artwork for Apache and PHP-FPM. GPL-3.0-only.

## Deployment on CentOS Stream 10

```sh
sudo dnf install httpd php php-fpm
sudo mkdir -p /var/www/html/selenograph
sudo cp index.php app.js style.css /var/www/html/selenograph/
sudo restorecon -RFv /var/www/html/selenograph
sudo systemctl enable --now php-fpm httpd
```

Open `http://localhost/selenograph/` or substitute the VM address. For remote access, configure the firewall according to your network policy. No writable web directories or SELinux exceptions are required.

## Architecture

PHP serves the document and restrictive security headers. Bootstrap 5.3.3 CSS is loaded from jsDelivr with subresource integrity; local CSS provides a usable fallback without internet access. No external JavaScript, database, Composer or Node runtime is required.

The Canvas simulation uses softened inverse-square acceleration and a kick-drift-kick integrator, with prescribed moving attractors and bounded fixed-step updates. This is an artistic test-particle model, not a mutually interacting N-body solver. The five formations have distinct field geometries. Click the canvas to add a temporary attractor. Adjust particle population, gravity, softening, time scale, persistence, brightness and perturbation. Four palettes, PNG capture, fullscreen and pause are available.

Adaptive rendering reduces active particles when frame rates fall. Hidden tabs suspend animation, device pixel ratio is capped at two, and reduced-motion preference starts the application paused. No server-side simulation or persistent data collection occurs.

## Checks

```sh
php -l index.php
node --check app.js
```

Node is optional and only needed for the JavaScript syntax check. Browser performance varies by hardware and virtual graphics configuration.
