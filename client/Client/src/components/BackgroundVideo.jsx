import homeBg from '../assets/images/Home-bg.jpg';

const BackgroundVideo = () => (
  <div className="relative w-screen h-[100dvh] overflow-hidden">
    <img
      src={homeBg}
      alt=""
      aria-hidden
      className="absolute inset-0 w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
  </div>
);

export default BackgroundVideo;
