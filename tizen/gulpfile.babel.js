import fs from 'fs';
import gulp from 'gulp';
import gulpif from 'gulp-if';
import { deleteAsync as del } from 'del';
import dom from 'gulp-dom';
import path from 'path';
import scan from 'gulp-scan';

// Allow overriding of jellyfin-web directory
let WEB_DIR = process.env.JELLYFIN_WEB_DIR || 'node_modules/jellyfin-web/dist';
WEB_DIR = path.resolve(WEB_DIR);
console.info('Using jellyfin-web from', WEB_DIR);

const DISCARD_UNUSED_FONTS = !!process.env.DISCARD_UNUSED_FONTS;

// /citadel interface: the approved design options (CSS, plus JS where CSS can't do it), shared with the server's web client
const UI_DIR = path.resolve(process.env.CITADEL_UI_DIR || '../branding/ui');
const UI_FILES = ['tokens', 'core', ...JSON.parse(fs.readFileSync(UI_DIR + '/approved.json', 'utf8'))]
    .flatMap(name => {
        const files = [name + '.css', name + '.js'].filter(f => fs.existsSync(UI_DIR + '/' + f));
        if (!files.length) throw new Error(`ui: option ${name} has no .css or .js in ${UI_DIR}`);
        return files;
    });

const paths = {
    assets: {
        src: [
            WEB_DIR + '/**/*',
            '!' + WEB_DIR + '/index.html'
        ],
        dest: 'www/'
    },
    index: {
        src: WEB_DIR + '/index.html',
        dest: 'www/'
    }
};

// Clean the www directory
function clean() {
    return del([
        'www'
    ]);
}

// Search for used fonts and add them to assets
function searchFonts() {
    if (!DISCARD_UNUSED_FONTS) return Promise.resolve('skipped');

    const assets = paths.assets.src;

    assets.push('!' + WEB_DIR + '/*.woff2');

    return gulp.src(WEB_DIR + '/main*.js')
        .pipe(scan({
            term: /[a-z0-9._-]*\.woff2/gi,
            fn: function (match) {
                const font = WEB_DIR + '/' + match;
                if (!assets.includes(font) && fs.existsSync(font)) {
                    console.debug(`Found font ${match}`);
                    assets.push(font);
                }
            }
        }));
}

// Copy unmodified assets
function copy() {
    return gulp.src(paths.assets.src, { encoding: false })
        .pipe(gulp.dest(paths.assets.dest));
}

// Add required tags to index.html
function modifyIndex() {
    return gulp.src(paths.index.src)
        .pipe(dom(function() {
            // inject CSP meta tag
            const meta = this.createElement('meta');
            meta.setAttribute('http-equiv', 'Content-Security-Policy');
            meta.setAttribute('content', 'default-src * \'self\' \'unsafe-inline\' \'unsafe-eval\' data: gap: file: filesystem: ws: wss:;');
            this.head.appendChild(meta);

            // Search for injected main.bundle
            let apploader = this.querySelector('script[src^=main]');

            if (apploader) {
                console.debug('Found injected main.bundle');
                apploader.setAttribute('defer', '');
            } else {
                // Search for injected apploader
                apploader = this.body.querySelector('script[src*="apploader"]');

                if (apploader) {
                    console.debug('Found injected apploader');
                    apploader.setAttribute('defer', '');
                } else {
                    console.debug('Inject apploader');

                    // inject apploader.js
                    apploader = this.createElement('script');
                    apploader.setAttribute('src', 'scripts/apploader.js');
                    apploader.setAttribute('defer', '');
                    this.body.appendChild(apploader);
                }
            }

            const injectTarget = apploader.parentNode;

            // inject webapis.js
            const webapis = this.createElement('script');
            webapis.setAttribute('src', '$WEBAPIS/webapis/webapis.js');
            injectTarget.insertBefore(webapis, apploader);

            // inject appMode script
            const appMode = this.createElement('script');
            appMode.text = 'window.appMode=\'cordova\';';
            injectTarget.insertBefore(appMode, apploader);

            // /citadel branding: title and logo stylesheet (jellyfin-web itself is left untouched)
            this.title = '/citadel';
            const brand = this.createElement('link');
            brand.setAttribute('rel', 'stylesheet');
            brand.setAttribute('href', '../citadel.css');
            this.head.appendChild(brand);
            for (const file of UI_FILES) {
                const tag = this.createElement(file.endsWith('.css') ? 'link' : 'script');
                if (file.endsWith('.css')) {
                    tag.setAttribute('rel', 'stylesheet');
                    tag.setAttribute('href', 'ui/' + file);
                } else {
                    tag.setAttribute('src', 'ui/' + file);
                }
                this.head.appendChild(tag);
            }

            // inject tizen.js
            const tizen = this.createElement('script');
            tizen.setAttribute('src', '../tizen.js');
            tizen.setAttribute('defer', '');
            injectTarget.insertBefore(tizen, apploader);

            return this;
        }))
        .pipe(gulp.dest(paths.index.dest))
}

// /citadel branding on the built output only: logo images and the product name in UI strings.
// Translation keys never contain "Jellyfin", so replacing the word in *-json chunks changes display text only.
function brand() {
    const www = paths.assets.dest;
    const logos = {
        '^banner-(dark|light)\\..*\\.png$': 'banner.png',
        '^icon-transparent\\..*\\.png$': 'icon-transparent.png',
        '^touchicon.*\\.png$': 'touchicon.png',
        '^favicon\\..*\\.ico$': 'favicon.ico'
    };
    const files = fs.readdirSync(www).concat(fs.readdirSync(www + 'favicons').map(f => 'favicons/' + f));
    let images = 0, strings = 0;
    for (const file of files) {
        const name = path.basename(file);
        for (const [pattern, src] of Object.entries(logos)) {
            if (new RegExp(pattern).test(name)) {
                fs.copyFileSync('branding/' + src, www + file);
                images++;
            }
        }
        if (/-json\..*\.chunk\.js$/.test(name)) {
            const text = fs.readFileSync(www + file, 'utf8');
            fs.writeFileSync(www + file, text.replace(/Jellyfin/g, '/citadel'));
            strings++;
        }
    }
    if (!images || !strings) throw new Error(`brand: replaced ${images} images, ${strings} string files`);
    console.info(`brand: replaced ${images} logo images, rebranded ${strings} translation files`);
    return Promise.resolve();
}

// Copy the approved design files and the logo they use into www
function ui() {
    fs.mkdirSync(paths.assets.dest + 'ui', { recursive: true });
    for (const file of UI_FILES) fs.copyFileSync(UI_DIR + '/' + file, paths.assets.dest + 'ui/' + file);
    fs.copyFileSync('branding/citadel-logo.png', paths.assets.dest + 'citadel-logo.png');
    console.info(`ui: added ${UI_FILES.length} design files from ${UI_DIR}`);
    return Promise.resolve();
}

// Default build task
const build = gulp.series(
    clean,
    searchFonts,
    gulp.parallel(copy, modifyIndex),
    brand,
    ui
);

// Export tasks so they can be run individually
export {
    clean,
    copy,
    modifyIndex
};
// Export default task
export default build;
