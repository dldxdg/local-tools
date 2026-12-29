(function () {
  'use strict';

  var loaded = Object.create(null);
  var hashers = null;
  var activeAlgos = [];

  var VENDOR_MAP = {
    md5: './vendor/md5.min.js',
    sha1: './vendor/sha1.min.js',
    sha256: './vendor/sha256.min.js',
    sha384: './vendor/sha512.min.js',
    sha512: './vendor/sha512.min.js'
  };

  function ensureScript(algoId) {
    if (!Object.prototype.hasOwnProperty.call(VENDOR_MAP, algoId)) return;
    var scriptPath = VENDOR_MAP[algoId];
    if (!scriptPath || loaded[scriptPath]) return;
    importScripts(scriptPath);
    loaded[scriptPath] = true;
  }

  function createHasher(algoId, hmacKey) {
    var hasKey = hmacKey !== null && hmacKey !== undefined;
    if (algoId === 'md5') return hasKey ? self.md5.hmac.create(hmacKey) : self.md5.create();
    if (algoId === 'sha1') return hasKey ? self.sha1.hmac.create(hmacKey) : self.sha1.create();
    if (algoId === 'sha256') return hasKey ? self.sha256.hmac.create(hmacKey) : self.sha256.create();
    if (algoId === 'sha384') return hasKey ? self.sha384.hmac.create(hmacKey) : self.sha384.create();
    if (algoId === 'sha512') return hasKey ? self.sha512.hmac.create(hmacKey) : self.sha512.create();
    throw new Error('Unsupported algorithm: ' + algoId);
  }

  self.onmessage = function (e) {
    var msg = e.data;
    if (!msg || !msg.type) return;

    try {
      if (msg.type === 'init') {
        activeAlgos = Array.isArray(msg.algos) ? msg.algos : [];
        hashers = Object.create(null);
        for (var i = 0; i < activeAlgos.length; i++) {
          var id = activeAlgos[i];
          ensureScript(id);
          var h = createHasher(id, msg.hmacKey);
          h.update(new Uint8Array(0));
          hashers[id] = h;
        }
        self.postMessage({ type: 'ready' });
        return;
      }

      if (msg.type === 'chunk') {
        var bytes = msg.data instanceof Uint8Array ? msg.data : new Uint8Array(msg.data);
        for (var j = 0; j < activeAlgos.length; j++) {
          hashers[activeAlgos[j]].update(bytes);
        }
        self.postMessage({ type: 'ack', id: msg.id });
        return;
      }

      if (msg.type === 'final') {
        var results = Object.create(null);
        for (var k = 0; k < activeAlgos.length; k++) {
          var aid = activeAlgos[k];
          results[aid] = hashers[aid].hex();
        }
        hashers = null;
        self.postMessage({ type: 'done', results: results });
      }
    } catch (err) {
      self.postMessage({ type: 'error', message: err && err.message ? err.message : 'Worker error' });
    }
  };
})();
