// A versão corrigida desta biblioteca é só ESM, mas `query-string` (do expo-router) a carrega
// com require(). O metro.config.js aponta para cá para entregar a função no formato esperado.
module.exports = require('decode-uri-component').default;
