const parcelEvents = require('../events/parcelEvents');

function timestamp() {
  return new Date().toISOString();
}

parcelEvents.on('parcel-booked', (booking) => {
  const notify = async () => {
    try {
      console.log(`[NOTIFY] start ${timestamp()} trackingId=${booking.trackingId} email=${booking.customerEmail}`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done ${timestamp()} trackingId=${booking.trackingId}`);
    } catch (error) {
      console.error(`[NOTIFY] failed ${timestamp()} trackingId=${booking.trackingId}:`, error.message);
    }
  };

  void notify();
});
