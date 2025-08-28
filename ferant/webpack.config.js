// webpack.config.js
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  // این گزینه حالت توسعه را فعال می‌کند و از هشدارهای اضافی جلوگیری می‌کند.
  mode: 'development', 

  // 1. نقطه ورودی برنامه
  entry: './src/index.js',

  // 2. تنظیمات خروجی
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
    publicPath: '/', 
  },

  // 3. تنظیمات لودرها برای فایل‌ها
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react'],
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },

  // 4. تنظیمات پلاگین‌ها
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
      filename: 'index.html',
    }),
  ],

  // 5. تنظیمات سرور توسعه
  devServer: {
    static: {
      directory: path.join(__dirname, 'dist'),
    },
    compress: true,
    port: 3001,
    historyApiFallback: true,
  },

  // 6. حل مشکل پسوند فایل‌ها
  resolve: {
    extensions: ['.js', '.jsx'],
  },
};
