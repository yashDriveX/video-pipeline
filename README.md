# Vehicle Inspection Video Generator

Automatically generates branded inspection videos with intro, vehicle details overlay, and CTA outro using the inspector character.

## Features

- ✅ Inspector character intro animation
- ✅ Vehicle details overlay on inspection video
- ✅ CTA outro with inspector
- ✅ Fully automated pipeline
- ✅ Uses ffmpeg for video processing

## Setup

```bash
npm install
```

## Usage

### Generate Complete Video

```javascript
import VideoGenerator from './src/generate.js';

const generator = new VideoGenerator({
  videoUrl: 'https://example.com/inspection.mp4', // or local path
  vehicleDetails: {
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    mileage: 45000
  },
  outputPath: 'output/final-video.mp4'
});

await generator.generate();
```

### Generate Intro Only

```bash
npm run intro
```

Creates a standalone intro video at `output/intro.mp4`

### Generate Outro Only

```bash
npm run outro
```

Creates a standalone outro video at `output/outro.mp4`

### Run Complete Pipeline

```bash
npm run generate
```

## Video Structure

1. **Intro (5s)**: Inspector character with intro text
2. **Main Video**: Original inspection footage with vehicle details overlay
3. **Outro (6s)**: Inspector character with CTA

## Customization

Edit `src/generate.js` to customize:
- Text content and styling
- Video durations
- Overlay positions
- Colors and fonts

## Requirements

- Node.js 18+
- ffmpeg installed on system
# pluto
