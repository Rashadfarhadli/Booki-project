import React from 'react';
import readingBannerImg from './../assets/reading-banner.png';

export default function ReadingBanner() {
  return (
    <section className="w-full py-10 my-8">
      <div className="container mx-auto px-4">
        <div className="overflow-hidden rounded-3xl  p-4 sm:p-6 md:p-8   ">
          <img
            src={readingBannerImg}
            alt="Booki - Oxu və Kəşf Et"
            className="h-auto w-full object-contain mx-auto "
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}