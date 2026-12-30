# WP Toolkit
A WordPress block theme and companion block plugin

## Prerequisites❕
Node.js and npm are required to build either the theme or the plugin. \
You can also get the prebuilt plugin version (not out yet!), though the purpose is to build and expand upon it yourself. \
If you want to run a local copy, Docker or your own localhost is also required

## What's included❔
Extras that ship with each package, on top of the boilerplate itself.

### Theme
Roboto Font \
esbuild setup with scss \
ESLint Config file

### Plugin
JS functions and example block for easy development in the same style \
ESLint Config file

## Getting started 📓
You can choose to get the plugin and/or the theme as they are separate and don't depend on each other

### Theme setup - once
1. Import the files from the themes folder and place them inside your WordPress's themes folder (on your local copy)
2. Go into the `style.css` file and change the names so they match your or your client's use case
3. Run the following command in the `wp-toolkit-theme` folder `npm install`
4. Set up the theme.json file: \
Palette = Colors \
FontSizes = Font sizes \
FontFamilies = Font \
SpacingSizes = Spacing \
Others = It's a theme file, check the documentation: [WordPress.org - theme-json-reference](https://developer.wordpress.org/block-editor/reference-guides/theme-json-reference/theme-json-living/)
5. Set your style settings in the `_variables.scss` file

#### Generate the CSS & JS
1. In the `wp-toolkit-theme` folder run `npm run build` to make a production build
2. When developing it is recommended to use `npm run dev` which sets a file watcher and auto runs the development build function \
It is not recommended to use this build as final production-ready code
3. When done developing upload the following files and folders: \
`/assets`, `/templates`, `functions.php`, `screenshot.png`, `style.css`, `theme.json`

### Plugin setup - once
1. Import the files from the plugins folder and place them inside your WordPress's plugin folder (on your local copy)
2. Run the following command in the `wp-toolkit-blocks` folder `npm install`

#### Generate the blocks
1. In the `wp-toolkit-blocks` folder run `npm run build` to make a production build
2. When developing it is recommended to use `npm run dev` which sets a file watcher and auto runs the development build function \
It is not recommended to use this build as final production-ready code
3. When done developing upload the following files and folders: \
`/build`, `wp-toolkit-blocks.php`, `menu.php`

### You are now all set to start developing 😊
For more documentation see `readme.md` files inside either the theme or plugin or look to the JSDOC above functions

### When done developing❕
When you are done developing remember that you should run the production build(s) \
`npm run build` - It properly minifies the code