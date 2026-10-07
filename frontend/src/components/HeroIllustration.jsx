import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import studentSvg from '../assets/booki-student.svg?raw';

const bookShapes = {
  pagesStart: '199.827,333.441 200.188,334 198.801,334 198.14,333.344 190.077,333.696 190,333 209,333 208.487,333.463',
  pagesOpen: '313.061,304.975 200.188,305 198.801,305 85.44,304.975 30.5,333 190,333 209,333 370,333',
  edgeStart: 'M184.5,332l0.5,9.5c0,0,5.635,7,14.661,7s14.839-7,14.839-7V332',
  edgeOpen: 'M13,341.5h172.224c0,0,5.973,7,15,7s14.776-7,14.776-7h172',
  bodyStart: 'M205.94,333H200h-7.524l-8.602,0.26l0.639,4.74 c0,0,0.044,0.473,0.138,0.637c0.779,1.371,4.964,7.938,15.35,7.938c10.182,0,14.449-6.029,15.356-7.561c0.13-0.219,0.191-0.299,0.191-0.299l0.664-5.716H205.94z',
  bodyOpen: 'M328.178,308.28L200,307.238L72.591,308.28 l-60.046,30.913l171.995-0.196c0,0,0.016,0.49,0.11,0.654c0.779,1.371,4.964,6.932,15.35,6.932c10.182,0,14.449-6.033,15.356-7.564c0.13-0.219,0.191-0.063,0.191-0.063L387.241,339L328.178,308.28z',
  rightStart: '199,299 199.016,174 199.7,174 199,326',
  rightOpen: '199,299 300.647,299 355.376,326 199,326',
  leftStart: '199,299 199.016,174 198.359,173.984 199,326',
  leftOpen: '199,299 96,299 44,326 199,326'
};

export default function HeroIllustration() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const svg = root?.querySelector('#student');
    if (!svg) return undefined;
    const select = (id) => svg.querySelector(id);
    const student = select('#stud_whole');
    const book = select('#book');
    const stars = svg.querySelectorAll('.stars');
    const circles = svg.querySelectorAll('.circle');
    const eyes = svg.querySelectorAll('.eye');
    const reflection = svg.querySelectorAll('.reflection');
    const pageFold = select('#pgFld');
    const paths = {
      pages: select('#btm_pgs'),
      edge: select('#bk_edg'),
      body: select('#bk_bdy'),
      right: select('#btm_r'),
      left: select('#btm_l')
    };
    const timeline = gsap.timeline({ repeat: -1, repeatDelay: 1 });

    gsap.set([student, book, ...stars, ...circles], { autoAlpha: 0 });
    gsap.set(student, { transformOrigin: '50% 100%', y: 35, scale: .7, rotation: 25 });
    gsap.set(book, { autoAlpha: 1 });
    Object.entries(paths).forEach(([key, element]) => {
      if (!element) return;
      const attribute = key === 'pages' || key === 'right' || key === 'left' ? 'points' : 'd';
      element.setAttribute(attribute, bookShapes[`${key}Start`]);
    });

    timeline
      .to(pageFold, { autoAlpha: 1, duration: .1 })
      .to(paths.pages, { attr: { points: bookShapes.pagesOpen }, duration: 1, ease: 'power2.inOut' }, '+=.6')
      .to(paths.edge, { attr: { d: bookShapes.edgeOpen }, duration: 1, ease: 'power2.inOut' }, '<')
      .to(paths.body, { attr: { d: bookShapes.bodyOpen }, duration: 1, ease: 'power2.inOut' }, '<')
      .to(paths.right, { attr: { points: bookShapes.rightOpen }, duration: 1, ease: 'power2.inOut' }, '<')
      .to(paths.left, { attr: { points: bookShapes.leftOpen }, duration: 1, ease: 'power2.inOut' }, '<')
      .to(circles, { autoAlpha: 1, scale: 1, transformOrigin: '50% 100%', duration: .6, stagger: .1, ease: 'back.out(1.7)' }, '-=.35')
      .to(stars, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: .6, stagger: .08, ease: 'elastic.out(1, .5)' }, '-=.3')
      .to(student, { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: .9, ease: 'back.out(1.7)' }, '-=.45')
      .to(student, { y: -5, duration: 2, ease: 'sine.inOut', repeat: 1, yoyo: true })
      .to(eyes, { scaleY: .08, transformOrigin: '50% 50%', duration: .08 })
      .to(eyes, { scaleY: 1, duration: .08 })
      .to(reflection, { x: 10, autoAlpha: .45, duration: 1.5, yoyo: true, repeat: 1 }, '<')
      .to(student, { autoAlpha: 0, y: 35, scale: .7, rotation: 25, duration: .5, ease: 'power2.in' }, '+=.8')
      .to(circles, { autoAlpha: 0, scale: 0, duration: .35, stagger: .08 }, '<')
      .to(stars, { autoAlpha: 0, scale: 0, duration: .25, stagger: .05 }, '<')
      .set(paths.pages, { attr: { points: bookShapes.pagesStart } })
      .set(paths.edge, { attr: { d: bookShapes.edgeStart } })
      .set(paths.body, { attr: { d: bookShapes.bodyStart } })
      .set(paths.right, { attr: { points: bookShapes.rightStart } })
      .set(paths.left, { attr: { points: bookShapes.leftStart } });

    return () => timeline.kill();
  }, []);

  return <div ref={rootRef} className="hero-illustration" dangerouslySetInnerHTML={{ __html: studentSvg.replace(/<style>[\s\S]*?<\/style>/, '') }} />;
}
