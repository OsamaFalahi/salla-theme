const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const ThemeWatcher = require('@salla.sa/twilight/watcher.js');
const CopyPlugin = require('copy-webpack-plugin');
const path = require('path');

const asset = file => path.resolve('src/assets', file || '');
const publicDir = file => path.resolve('public', file || '');

/**
 * كل مدخل (entry) هنا يصبح ملفاً داخل public/ ويُستدعى من القوالب بـ {{ 'name.js' | asset }}
 *  - app       : الأنماط العامة + سكربت الثيم (يُحمَّل في كل الصفحات)
 *  - home      : الصفحة الرئيسية (سلايدر، تبويبات المنتجات)
 *  - product   : صفحة المنتج + قوائم المنتجات
 *  - checkout  : صفحة السلة
 */
module.exports = {
    entry: {
        app: [asset('styles/app.scss'), asset('js/app.js')],
        home: asset('js/home.js'),
        product: [asset('js/product.js'), asset('js/products.js')],
        checkout: asset('js/cart.js'),
    },
    output: {
        path: publicDir(),
        clean: true,
        chunkFilename: '[name].[contenthash].js',
    },
    stats: {modules: false, assetsSort: 'size', assetsSpace: 50},
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /(node_modules)/,
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env'],
                        plugins: ['@babel/plugin-transform-runtime'],
                    },
                },
            },
            {
                test: /\.(s(a|c)ss)$/,
                use: [
                    MiniCssExtractPlugin.loader,
                    {loader: 'css-loader', options: {url: false}},
                    'postcss-loader',
                    'sass-loader',
                ],
            },
        ],
    },
    plugins: [
        new ThemeWatcher(),
        new MiniCssExtractPlugin(),
        new CopyPlugin({patterns: [{from: asset('images'), to: publicDir('images')}]}),
    ],
    optimization: {
        minimizer: ['...', new CssMinimizerPlugin()],
    },
};
