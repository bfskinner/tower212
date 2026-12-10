"use strict";
/* Colour scripts for the five levels. Each theme drives the sky, three parallax layers and the ground. */
const THEMES = {
  day: {
    sky: ['#1f7fd6', '#63b8f0', '#cfeefb'],
    sun: { x: 770, y: 112, r: 34, core: '#fffbe0', glow: '255,246,190' },
    cloud: ['#ffffff', '#c4dcf0'], cloudAlpha: 0.95,
    far: ['#a9cfe2', '#93bfd6', '#7fb0ca'], farLine: '#8fc3a8',
    mid: ['#7fcf8f', '#4fa873'], near: ['#3f9e60', '#27754a'],
    leaf: ['#2f9257', '#1f6f43', '#6cc788'], trunk: ['#8a6846', '#5f452d'],
    grass: ['#74dc7f', '#3fb35f', '#237f45'], dirt: ['#b98250', '#93603a', '#6d4428'],
    pit: '20,60,60', lamp: false
  },
  storm: {
    sky: ['#2b3442', '#4d5d6e', '#8b9aa5'],
    sun: null,
    cloud: ['#77838f', '#3d4753'], cloudAlpha: 0.96, cloudCount: 16,
    far: ['#6f8089', '#62737d', '#55666f'], farLine: '#4f6f64',
    mid: ['#4f7f6b', '#345c4d'], near: ['#2c5a46', '#1b3d30'],
    leaf: ['#245c45', '#173f30', '#3f7f63'], trunk: ['#5c4a38', '#3a2d22'],
    grass: ['#4fa56e', '#2f7d50', '#1c5638'], dirt: ['#7d6048', '#604632', '#463123'],
    pit: '10,25,30', lamp: true, rain: true
  },
  night: {
    sky: ['#070b24', '#131c4a', '#2d3f7c'],
    sun: { x: 770, y: 104, r: 30, core: '#f7f3d8', glow: '190,205,255', moon: true },
    cloud: ['#3a4a86', '#1d2757'], cloudAlpha: 0.75,
    far: ['#1c2a5e', '#172350', '#121c42'], farLine: '#16304a',
    mid: ['#1d4a52', '#12333c'], near: ['#123a36', '#0a2422'],
    leaf: ['#12463c', '#0b2e29', '#1f6a58'], trunk: ['#2f2a2a', '#1b1818'],
    grass: ['#2f9a72', '#1f6f55', '#12463a'], dirt: ['#5a4a45', '#40332f', '#2a211f'],
    pit: '3,6,20', lamp: true, stars: true, windows: true
  },
  sunset: {
    sky: ['#3d2a6e', '#e2586a', '#ffc46b'],
    sun: { x: 690, y: 338, r: 62, core: '#fff1b8', glow: '255,196,110' },
    cloud: ['#ffd9b0', '#c7628a'], cloudAlpha: 0.9,
    far: ['#b9607f', '#a3527a', '#8b4674'], farLine: '#7b3f70',
    mid: ['#7d4470', '#57305c'], near: ['#44264f', '#2a1736'],
    leaf: ['#3a2148', '#27153a', '#6b3a6a'], trunk: ['#2c1a30', '#1b0f22'],
    grass: ['#8fc76a', '#4f9a55', '#2f6a45'], dirt: ['#a06a4a', '#7d4d38', '#5a3429'],
    pit: '40,15,45', lamp: true
  },
  gameday: {
    sky: ['#0f6fd0', '#4fb0f2', '#bfe9ff'],
    sun: { x: 800, y: 96, r: 32, core: '#fffbe0', glow: '255,246,190' },
    cloud: ['#ffffff', '#bfdcf5'], cloudAlpha: 0.95, cloudCount: 7,
    far: ['#9fc9e3', '#8abbd9', '#76aacd'], farLine: '#7fc0a0',
    mid: ['#62c48a', '#3d9e6c'], near: ['#2f9a5c', '#1c6f44'],
    leaf: ['#278a52', '#196640', '#62c486'], trunk: ['#8a6846', '#5f452d'],
    grass: ['#7be08a', '#36b864', '#1f8247'], dirt: ['#b98250', '#93603a', '#6d4428'],
    pit: '15,55,60', lamp: true, stadium: true, confetti: true
  }
};
