const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

const registerNotificationListener = () => {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on('parcel-booked', (payload) => {
    try {
      const { trackingId, destinationCity, customerEmail } = payload || {};
      const startTimestamp = new Date().toISOString();
      console.log(
        `[NOTIFY] start [${startTimestamp}] Sending SMS notification for trackingId=${trackingId}, destination=${destinationCity}, customer=${customerEmail}`
      );

      // Simulate ~2 second asynchronous SMS dispatch without blocking the HTTP response
      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[NOTIFY] done  [${doneTimestamp}] SMS notification sent for trackingId=${trackingId} -> ${customerEmail}`
          );
        } catch (innerErr) {
          console.error('[NOTIFY] error during delayed notification:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[NOTIFY] listener error:', err.message);
    }
  });
};

// Register immediately when required once at server start
registerNotificationListener();

module.exports = registerNotificationListener;
