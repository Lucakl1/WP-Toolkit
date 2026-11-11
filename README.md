#####
Currently outdated fore themes
and the genneral of it is fore cphd not wpt themes and or plugin
#####


# CPHD WordPress toolkit
A WordPress block theme and companion block plugin: a preset SCSS/uglify-js/theme.json foundation plus a set of performance-focused, dynamically rendered Gutenberg blocks - including a responsive container with full flex/grid layout controls.

## Prerequisites❕
node and npm are required to build either package. \
A working WordPress install

## What's included❔
Extras that ship with each package, on top of the boilerplate itself.

### Theme
MarkPro Font \
counter.js

### Plugin
Nothing as of now \
However no block depends on each other so if there is blocks you don't want you can simply delete them

## Getting started 📓
You can choose to get the plugin and/or the theme as they are separate and don't depend on each other

### Theme
1. Import the files from the themes folder and set it inside your WordPress's themes folder (on your local copy)
2. Go into the `style.css` file and change the names so they match the client
3. Run the following command in the `cphd-themes` folder `npm install`
4. Set the theme: - Optional \
Palette = Colors \
FontSizes = Font sizes \
FontFamilies = Font \
SpacingSizes = Spacing slider in the Gutenberg blocks \
Others = It's an open file: [WordPress.org - theme-json-reference](https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/)
5. Set your style settings in the _themeSettings.scss file

#### Generate the CSS & JS
1. Run in the `cphd-themes` folder `npx gulp` or `npx gulp build` to make a one-off build
2. When developing it is recommended to use `npx gulp dev` which sets a file watcher and auto runs the build function
3. When done developing upload the following files and folders: \
`/assets`, `/templates`, `functions.php`, `screenshot.png`, `style.css`, `theme.json`

### Plugin
1. Import the files from the plugins folder and set it inside your WordPress's plugin folder (on your local copy)
2. Run the following command in the `cphd-blocks` folder `npm install`

#### Generate the blocks
1. In the `cphd-blocks` folder run `npm run build` to make a one-off build
2. When developing it is recommended to use `npm run start` which sets a file watcher and auto runs the build function
3. When done developing upload the following files and folders: \
`/build`, `cphd-blocks.php`

### When done developing❕
When you are done developing you should run the one-off builds of your chosen parts \
Theme: `npx gulp build` \
Plugin: `npm run build` \
It properly minifies the code

### You are now all set to start developing 😊