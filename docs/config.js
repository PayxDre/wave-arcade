// Pairing service that introduces the phone to the TV. After that they talk directly.
// null uses the free public PeerJS service. To run your own (npm: "peer"), put its details here,
// for example { host: 'pair.example.com', port: 443, path: '/', secure: true }
// Also replace 0.peerjs.com with your address in build.py, which limits where the phone page may connect.
self.WAVE_PEER = null;

// Backup route for older TVs that cannot connect straight to a phone. null turns it off.
// Put the address of your own free relay here (see relay/worker.js), for example 'wss://wave-arcade-relay.yourname.workers.dev'
self.WAVE_RELAY = null;
