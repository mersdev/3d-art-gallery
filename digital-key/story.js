// A fictional fleet handover based only on publicly documented concepts.
export const story = [
 {
  title: 'The key that stays behind', era: 'Fleet desk', tag: 'Owner Key',
  before: ['A driver is picking up a Mercedes-Benz rental.', 'The fleet needs an Owner Key, not a phone for each car.'],
  action: 'Add the car to the fleet',
  after: ['The fleet server manages this car’s Owner Key.', 'That is the Server-Based Owner Device, or S B O D.'],
  note: 'The “device” is a server-side owner role in the CCC fleet use case. This scene models one managed Owner Key for this demonstration vehicle. Adding a car is a story event, not an implementation of vehicle enrolment.'
 },
 {
  title: 'Only what the driver needs', era: 'Fleet desk', tag: 'Permissions',
  before: ['This rental needs permission to unlock and drive.', 'The fleet sets an access window for the booking.'],
  action: 'Send the rental invitation',
  after: ['The invitation is on its way to the driver.', 'The Owner Key stays with the fleet.'],
  note: 'The CCC calls these permissions entitlements. Time-limited access and entry without permission to drive are examples, not a promise that every Mercedes-Benz model or rental provider supports each option.'
 },
 {
  title: 'A key for the driver', era: 'Driver’s phone', tag: 'Friend Key',
  before: ['The driver opens the rental invitation.', 'The phone will get its own key, not a copy of the Owner Key.'],
  action: 'Accept the shared key',
  after: ['The phone now shows a Friend Key for this rental.', 'It is separate from the server’s Owner Key.'],
  note: 'A Friend Key means shared access. Here the phone is a generic Wallet illustration. The exact prompts, setup and supported devices vary by product.'
 },
 {
  title: 'The car checks the key', era: 'Pickup bay', tag: 'Vehicle access',
  before: ['The driver is at the pickup bay.', 'Will the car let this key unlock and start it?'],
  action: 'Unlock the demo car',
  after: ['The car checks the key and its permissions.', 'This rental allows both entry and driving.'],
  note: 'Unlock and start are distinct permissions. Both are allowed for this fictional renter during the booking. The animation runs entirely in your browser and does not connect to a real car.'
 },
 {
  title: 'Return the car, end the key', era: 'Return bay', tag: 'Termination',
  before: ['The car is back. The rental is over.', 'The fleet no longer wants this driver to have access.'],
  action: 'End the driver’s access',
  after: ['The Friend Key is terminated. Try it again: access is denied.', 'The fleet still holds the Owner Key, ready for the next booking.'],
  note: 'Termination is permanent for that shared key. A later booking can receive a new key. Suspension is different: it is temporary. This demo shows the result after termination takes effect, not how long a real vehicle or wallet takes to update.'
 }
];
