/* CarsOne — photo galleries for the model page (slider + full-page viewer).
 *
 * EDIT THIS LIST to add photos. Key = model id from data.js. Photos show in this order.
 *   src  → image file (best 1920 × 1080, 16:9), or a video (.mp4 / .webm) for Shorts
 *   part → part name shown on the photo
 *   cat  → section button, one of C1_GALLERY_SECTIONS below
 *   credit → optional photo credit, shown in the full-page viewer
 * A section with no photos says "coming soon" in the full-page viewer.
 * Models that aren't listed keep the drawn illustration.
 */
(() => {
  window.C1_GALLERY_SECTIONS = ['Shorts', 'Exterior', 'Dashboard', 'Infotainment', 'Seats', 'AC', 'Control', 'Highlights', 'Styling', 'Boot', 'Colours'];
  const credit = 'Photo: Jason Lawrence · CC BY 2.0 · Wikimedia Commons · background removed, cropped';
  window.C1_GALLERY = {
    fronx: [
      { src: 'assets/cars/fronx.jpg', part: 'Right Front Three Quarter', cat: 'Exterior', credit },
      { src: 'assets/cars/fronx/side-profile.jpg', part: 'Side Windows & Roof Rail', cat: 'Exterior', credit },
      { src: 'assets/cars/fronx/mirror.jpg', part: 'Outside Mirror', cat: 'Exterior', credit },
      { src: 'assets/cars/fronx/headlamp.jpg', part: 'Headlamp & DRL', cat: 'Highlights', credit },
      { src: 'assets/cars/fronx/grille.jpg', part: 'Front Grille', cat: 'Styling', credit },
      { src: 'assets/cars/fronx/front-wheel.jpg', part: 'Front Alloy Wheel', cat: 'Styling', credit },
      { src: 'assets/cars/fronx/rear-wheel.jpg', part: 'Rear Alloy Wheel', cat: 'Styling', credit },
    ],
  };
})();
