const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const shim = path.join(__dirname, 'src/shims/decode-uri-component.js');

config.resolver.resolveRequest = (context, modulo, plataforma) =>
  modulo === 'decode-uri-component' && context.originModulePath !== shim
    ? { type: 'sourceFile', filePath: shim }
    : context.resolveRequest(context, modulo, plataforma);

module.exports = config;
