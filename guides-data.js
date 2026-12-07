const guidesData = [
{
    id: 'flat-frames',
    title: 'Flat Frames: What They Fix and How to Take Them',
    category: 'basics',
    updated: '2026-11-14',
    image: 'guides/previews/flat-frames.jpg',
    shortDescription: 'What flat frames correct, how to take good ones with a panel, the sky or a T-shirt, and how to fix flats that make things worse.',
    link: 'guides/flat-frames.html',
    detailImage: '../guides/flat-frames.jpg',
    fullContent: [
        { type: 'paragraph', content: 'Flat frames are the calibration frames people skip most, and the ones that make the biggest difference to the background. They fix dark corners and dust shadows, which no amount of processing removes cleanly afterwards.' },
        { type: 'heading', content: 'What flats fix' },
        { type: 'paragraph', content: 'Your telescope and camera don’t light the sensor evenly. A flat frame is a picture of that unevenness, taken through the same optics, of an evenly lit surface. During calibration every light frame is divided by the flat, and the problems cancel out.' },
        { type: 'figure', src: '/guides/flat-frames-single-flat.jpg', alt: 'A single flat frame, stretched, with darker edges and several round dust shadows', caption: 'One of my flat frames, stretched so the problems are easy to see: darker edges from vignetting and round shadows from dust.' },
        { type: 'list', items: [
            '<strong>Vignetting:</strong> the corners get less light than the center, so they come out darker.',
            '<strong>Dust shadows:</strong> dust on the filter or the camera window shows up as dark rings or blobs. The further the dust is from the sensor, the bigger and softer the shadow.',
            '<strong>Pixel differences:</strong> pixels aren’t all equally sensitive, and flats even that out too.'
        ]},
        { type: 'compare', images: [
            { src: '/guides/flat-frames-without.jpg', alt: 'Andromeda Galaxy luminance stack calibrated without flats, with corners fading to black', caption: 'Without flats: the corners fall off toward black.' },
            { src: '/guides/flat-frames-with.jpg', alt: 'The same Andromeda Galaxy luminance stack calibrated with flats, with an even background', caption: 'With flats: an even background all the way to the edges.' }
        ]},
        { type: 'paragraph', content: 'The harder you stretch an image, the more this shows, and faint detail near the edges is the first thing to suffer.' },
        { type: 'heading', content: 'The rule: nothing can move' },
        { type: 'paragraph', content: 'A flat only works if it matches the light frames exactly. Between the lights and the flats, keep all of this the same:' },
        { type: 'list', items: [
            'The focus position.',
            'The camera rotation and the whole imaging train. Don’t take the camera off.',
            'The filter. Every filter needs its own flats, because each one has its own dust.',
            'Gain, offset and binning. Use the same settings as your lights.'
        ]},
        { type: 'paragraph', content: 'Dust also moves over time, so flats from last month often don’t match tonight’s dust. The safest flats are taken the same night, right after the last light frame.' },
        { type: 'heading', content: 'How bright should they be?' },
        { type: 'paragraph', content: 'Aim for the middle of the histogram, around half of the camera’s range. On a 16-bit camera that’s roughly 25,000 to 35,000 ADU. Too dark and the flats add noise. Too bright and you get close to where the sensor stops responding evenly.' },
        { type: 'paragraph', content: 'NINA’s Flat Wizard does this for you. It changes the exposure time or the panel brightness until it hits the target you set.' },
        { type: 'note', content: '<strong>Avoid very short flats.</strong> Some LED panels flicker when they’re dimmed, which shows up as bands in very short exposures. If your panel is dimmable, turn it down so each flat takes a second or more.' },
        { type: 'heading', content: 'How many?' },
        { type: 'paragraph', content: 'Around 20 to 30 flats per filter is plenty. Taking more mostly takes longer without a visible difference.' },
        { type: 'heading', content: 'Dark flats' },
        { type: 'paragraph', content: 'Flats have their own offset and noise, and that has to be removed before they’re used. Otherwise they correct too much or too little. Take <strong>dark flats</strong> for this: the same exposure time, gain and temperature as the flats, but with the telescope covered. 20 to 30 is enough here too.' },
        { type: 'paragraph', content: 'With very short flats you can use bias frames instead, but dark flats work in every case, so they’re the simpler choice.' },
        { type: 'heading', content: 'Ways to light them' },
        { type: 'list', items: [
            '<strong>T-shirt at dusk:</strong> a white T-shirt pulled tight over the front of the telescope, pointed at the bright sky after sunset. It’s free, but the light changes quickly and you have to be there.',
            '<strong>Tablet or laptop screen:</strong> a white screen held against the dew shield. It works for small telescopes, but the screen has to cover the whole opening, and many screens are too bright for anything but very short exposures.',
            '<strong>Sky flats:</strong> the twilight sky with nothing in front of the telescope. Good for wide fields, but stars and the changing light make them harder to get right.',
            '<strong>Flat panel:</strong> an even light source that sits on the dew shield. With a dimmable panel you set the brightness instead of chasing the exposure time, and you get the same result every night.',
            '<strong>Motorized flat panel:</strong> a panel with a cover that NINA can close by itself. The flats are taken at the end of the sequence while you sleep, with nothing moved since the last light frame.'
        ]},
        { type: 'paragraph', content: 'That last one is why I’m building <a href="../flatpanel">my own motorized flat panel</a>. Taking flats was the one part of the night I still had to do by hand.' },
        { type: 'heading', content: 'Automatic flats in NINA' },
        { type: 'steps', items: [
            'Connect your flat panel in NINA under Equipment.',
            'Open the Flat Wizard, pick your filters and set the target brightness.',
            'Run it once to train each filter. NINA saves the exposure time and panel brightness for each one.',
            'In the End area of your sequence, add a <strong>Trained Flat Exposure</strong> for each filter. It closes the cover, turns on the light at the trained brightness, takes the flats and turns the light off.',
            'Add a <strong>Trained Dark Flat Exposure</strong> for each filter to take the dark flats the same way, with the light off.'
        ]},
        { type: 'note', content: 'The trained values are only used when gain, offset and binning match the instruction exactly. If NINA says it can’t find trained values, check those first.' },
        { type: 'paragraph', content: 'My <a href="sleep-while-using-telescope-nina">NINA automation guide</a> shows where this fits in a full night.' },
        { type: 'heading', content: 'When flats make it worse' },
        { type: 'list', items: [
            '<strong>Corners brighter than the center after calibration:</strong> this is overcorrection. It usually means the dark flats or bias are missing, or the flats were far too bright or too dark.',
            '<strong>Dust shadows turn into bright rings:</strong> the dust moved, or the camera was rotated or refocused between the lights and the flats.',
            '<strong>A new gradient across the image:</strong> the panel or screen wasn’t evenly lit, or light leaked in around the edges.',
            '<strong>Flats that do nothing at all:</strong> check that the flats were taken through the same filter as the lights. It’s an easy mix-up when you calibrate by hand.'
        ]},
        { type: 'heading', content: 'Summary' },
        { type: 'list', items: [
            'Flats fix vignetting and dust shadows, which processing can’t properly fix afterwards.',
            'Take them with nothing changed since the light frames, one set per filter.',
            'Aim for about half of the histogram and 20 to 30 flats per filter.',
            'Take dark flats to go with them.',
            'With a motorized panel, NINA can take them at the end of the night on its own.'
        ]}
    ]
},
{
    id: 'sleep-while-using-telescope-nina',
    title: 'Let NINA Image All Night While You Sleep',
    category: 'advanced',
    updated: '2026-11-14',
    image: 'guides/previews/sleep-while-using-telescope-nina-preview.jpg',
    shortDescription: 'How to build a NINA sequence that runs from dusk to dawn on its own, takes flats at the end and copes when something goes wrong.',
    link: 'guides/sleep-while-using-telescope-nina.html',
    detailImage: '../guides/sleep-while-using-telescope-nina.jpg',
    fullContent: [
        { type: 'paragraph', content: 'The goal is simple: start the sequence in the evening, go to bed, and wake up to a parked mount, a warm camera, a full night of subs and a set of flats. NINA’s Advanced Sequencer can do all of that, but only if the sequence is built for the things that go wrong at 3 AM.' },
        { type: 'paragraph', content: 'This guide assumes you can already connect your equipment in NINA, plate solve and take an exposure. It’s written for NINA 3.' },
        { type: 'heading', content: 'How the Advanced Sequencer works' },
        { type: 'paragraph', content: 'A sequence has three areas that run in order: <strong>Start</strong>, <strong>Target</strong> and <strong>End</strong>. Start gets the equipment ready, Target holds one or more targets, and End shuts everything down. Inside them you build with four kinds of items:' },
        { type: 'list', items: [
            '<strong>Instructions</strong> do one thing, like slewing, running autofocus or taking exposures. They run from top to bottom.',
            '<strong>Containers</strong> group instructions. A Deep Sky Object container also holds the target’s coordinates.',
            '<strong>Triggers</strong> watch for something during the night, like the target drifting or the stars getting soft, and step in when it happens.',
            '<strong>Loop conditions</strong> decide how long a container keeps repeating, for example until dawn or until the target sets.'
        ]},
        { type: 'paragraph', content: 'Triggers and loop conditions are what make a sequence work without you. Instructions alone only work on a perfect night.' },
        { type: 'heading', content: 'Start of the night' },
        { type: 'paragraph', content: 'Connect all your equipment before you press start. Then put the things that only happen once in the Start area:' },
        { type: 'steps', items: [
            '<strong>Cool Camera</strong>, with a duration of a few minutes so it doesn’t cool all at once.',
            '<strong>Wait for Time</strong>, set to astronomical dusk for LRGB or nautical dusk for narrowband.',
            '<strong>Unpark Scope</strong>.'
        ]},
        { type: 'note', content: '<strong>Imaging far north?</strong> In Norway the sky never gets astronomically dark in summer. Use nautical dusk and dawn in that part of the year, or the sequence will wait for a darkness that never comes.' },
        { type: 'heading', content: 'Setting up a target' },
        { type: 'paragraph', content: 'Each target gets its own Deep Sky Object container. These instructions start every target:' },
        { type: 'steps', items: [
            '<strong>Wait until Above Horizon</strong>, with an offset that clears your trees and roof. If your view is blocked up to 25 degrees, set the offset to 25.',
            '<strong>Slew and Center</strong>, which plate solves and puts the target where you framed it.',
            '<strong>Run Autofocus</strong>.',
            '<strong>Start Guiding</strong>.'
        ]},
        { type: 'paragraph', content: 'After that comes the imaging loop with the exposures, and the triggers and loop conditions below.' },
        { type: 'heading', content: 'Triggers that keep the night going' },
        { type: 'paragraph', content: 'Triggers are checked between instructions while the target runs. These are the ones worth adding to every target, with values that are a good place to start:' },
        { type: 'list', items: [
            '<strong>Meridian Flip</strong> flips the mount when the target crosses the meridian, then recenters and restarts guiding. Add it as a global trigger so it covers every target.',
            '<strong>Center After Drift</strong> plate solves every few exposures and recenters if the target has moved too far. Checking after every exposure with a limit of about 3 arcminutes suits a small refractor.',
            '<strong>Restore Guiding</strong> restarts guiding if it stops, for example after a cloud passes.',
            '<strong>AF After HFR Increase</strong> refocuses when the stars get bigger. A 7% increase over the last 5 frames is a good start. Set it lower and NINA refocuses all night.',
            '<strong>AF After Temperature Change</strong> refocuses as the night cools. About 1 °C works for a small refractor.'
        ]},
        { type: 'paragraph', content: 'Two autofocus triggers can sound like too much, but they catch different things. The temperature trigger refocuses before the stars get soft, and the HFR trigger catches everything else.' },
        { type: 'heading', content: 'Loop conditions: when to stop' },
        { type: 'paragraph', content: 'A target keeps imaging as long as all of its loop conditions are true. When one of them fails, NINA moves on to the next target, or to the End area if there are none left. These two cover most nights:' },
        { type: 'list', items: [
            '<strong>Loop Until Time</strong>, set to dawn. Nautical dawn gives you more time, but the sky is already brightening, which hurts LRGB more than narrowband. For broadband, astronomical dawn is the safer choice.',
            '<strong>Loop While Altitude Above Horizon</strong> stops the target when it sinks below your horizon.'
        ]},
        { type: 'heading', content: 'LRGB in one loop' },
        { type: 'paragraph', content: 'Instead of shooting all the luminance first and the colors after, rotate through the filters inside the loop. If clouds come in after midnight, you still have some of every filter instead of a pile of luminance and nothing else.' },
        { type: 'list', items: [
            '<strong>Ratio:</strong> 3 luminance for every 1 red, 1 green and 1 blue. Luminance carries the detail, so it gets the most time.',
            '<strong>Smart Exposure</strong> changes the filter and takes the exposures in one instruction, so each filter is one line in the loop.',
            '<strong>Dither once per cycle</strong>, after the blue exposure, instead of after every frame. Dithering takes time, and once per cycle is enough when you collect a lot of subs.',
            '<strong>Filter offsets</strong> let NINA adjust the focus when it changes filter instead of running a full autofocus. Run autofocus on each filter a few times, note the average positions, and enter the differences in NINA’s filter wheel settings.'
        ]},
        { type: 'heading', content: 'Flats at the end of the night' },
        { type: 'paragraph', content: 'Flats have to be taken with the camera and focus exactly as they were during the night. The easiest time is right after the last target, before anything has moved.' },
        { type: 'paragraph', content: 'With a flat panel that NINA controls, this goes in the End area. Train each filter once in the Flat Wizard, then add a <strong>Trained Flat Exposure</strong> for each filter. It closes the cover, turns the light on at the trained brightness, takes the flats and turns the light off. Turn on keep closed on the last one so the cover stays shut for the day.' },
        { type: 'paragraph', content: 'This is why I started building <a href="../flatpanel">my own motorized flat panel</a>. My <a href="flat-frames">flat frames guide</a> covers what flats fix and how to get them right. Without a panel that NINA can control, take your flats in the morning before you touch anything.' },
        { type: 'heading', content: 'End of the night' },
        { type: 'steps', items: [
            '<strong>Stop Guiding</strong>.',
            '<strong>Park Scope</strong>.',
            '<strong>Warm Camera</strong>, again over a few minutes.',
            'A message to your phone that the night is done, see below.'
        ]},
        { type: 'heading', content: 'When nobody is watching' },
        { type: 'paragraph', content: 'A sequence that runs without you needs a way to protect itself and a way to tell you when something goes wrong.' },
        { type: 'list', items: [
            '<strong>Weather:</strong> a cloud or rain sensor connected as a safety monitor. Add <strong>Loop While Safe</strong> to each target so imaging stops when it turns unsafe, and make sure the End area parks the mount.',
            '<strong>Notifications:</strong> the Ground Station plugin can send a message to your phone, for example through Pushover, Telegram or email, when the sequence fails or finishes.',
            '<strong>Remote access:</strong> AnyDesk, TeamViewer or RustDesk let you check the imaging PC from bed instead of walking outside.',
            '<strong>USB:</strong> a lot of night-time failures come from USB. Use short, good cables and a powered hub, and turn off USB power saving in Windows.'
        ]},
        { type: 'heading', content: 'When things go wrong' },
        { type: 'list', items: [
            '<strong>Autofocus gives a different result every run:</strong> check the step size and backlash settings, and try the Hocus Focus plugin, which is better at detecting stars.',
            '<strong>The target slowly drifts out of the frame:</strong> add Center After Drift and check that PHD2 is guiding well.',
            '<strong>Guiding fails after the meridian flip:</strong> check that the flip settings recenter the target and allow a few seconds to settle before imaging starts again.',
            '<strong>The target ended long before dawn:</strong> check the loop conditions. A wrong dawn setting or a horizon offset that’s too high is the usual cause.',
            '<strong>The sequence stopped in the middle of the night:</strong> read the log. NINA writes one log file per session to <code>%LOCALAPPDATA%\\NINA\\Logs</code>, and the last lines before it stopped usually say why.'
        ]},
        { type: 'heading', content: 'Plugins worth installing' },
        { type: 'list', items: [
            '<strong>Three Point Polar Alignment</strong> for polar alignment through the main camera.',
            '<strong>Hocus Focus</strong> for better star detection and autofocus.',
            '<strong>Ground Station</strong> for notifications to your phone.',
            '<strong>Target Scheduler</strong> if you image several targets and want NINA to pick the best one for each part of the night.'
        ]},
        { type: 'heading', content: 'Test it before you trust it' },
        { type: 'paragraph', content: 'Build one target with the basics first and run it on a clear night while you’re still awake. Then try to break it: unplug a USB cable, cover the guide scope, stop guiding by hand. When the sequence recovers on its own every time, it’s ready for a night without you.' }
    ]
},
{
    id: 'stacked-images-look-like',
    title: 'What Should Stacked Images Look Like?',
    category: 'basics',
    updated: '2026-11-14',
    image: 'guides/previews/stacked-images-look-like.jpg',
    shortDescription: 'Why a fresh stack looks dark, flat and sometimes green, how to look at it properly, and what to check before you start processing.',
    link: 'guides/stacked-images-look-like.html',
    detailImage: '../guides/stacked-images-look-like.jpg',
    fullContent: [
        { type: 'paragraph', content: 'You stack a night of data, open the result, and it looks like almost nothing: a dark, flat image, maybe with a green tint. That’s normal. The data is fine, it just hasn’t been stretched yet.' },
        { type: 'heading', content: 'Linear data' },
        { type: 'paragraph', content: 'A fresh stack is <strong>linear</strong>: each pixel value is proportional to the light that hit the sensor. Most of a deep sky image is very faint, so nearly all the detail sits in the bottom few percent of the brightness range. On a normal screen that looks almost black, with only the brightest stars and the core of a galaxy showing.' },
        { type: 'paragraph', content: '<strong>Stretching</strong> is a non-linear change that lifts the faint parts much more than the bright parts, so the nebula or the galaxy arms become visible. Once you stretch, the data is no longer linear, and some processing steps work best before that point.' },
        { type: 'heading', content: 'Look at it with a screen stretch' },
        { type: 'paragraph', content: 'You don’t have to change the data to see what’s in it. Most processing programs can show a temporary stretch on screen while the file itself stays linear:' },
        { type: 'list', items: [
            '<strong>PixInsight:</strong> the Screen Transfer Function (STF). The auto stretch button gives a quick preview.',
            '<strong>Siril:</strong> switch the display mode from Linear to AutoStretch.',
            'Most other programs have something similar.'
        ]},
        { type: 'paragraph', content: 'An auto stretch is harsh and noisy on purpose. It’s for checking the data, not for judging how the final image will look.' },
        { type: 'heading', content: 'Why it looks green' },
        { type: 'paragraph', content: 'With a one-shot color (OSC) camera, the sensor has a Bayer filter with twice as many green pixels as red or blue, and most sensors are also most sensitive to green light. So a fresh stack is often strongly green until you color calibrate it.' },
        { type: 'paragraph', content: 'Removing the green is part of normal processing: remove the gradients first, then color calibrate, for example with SPCC in PixInsight or Photometric Color Calibration in Siril.' },
        { type: 'heading', content: 'With a mono camera' },
        { type: 'paragraph', content: 'A mono camera gives you one stack per filter, and each one looks dark and gray rather than green. The color comes later, when you combine the red, green and blue stacks, plus luminance or Hα if you have them.' },
        { type: 'heading', content: 'What to check before processing' },
        { type: 'paragraph', content: 'With a screen stretch you can already tell a lot about the data before spending hours on it:' },
        { type: 'list', items: [
            '<strong>Stars:</strong> round across the whole frame. Stars stretched in one direction point to tracking or guiding. Odd shapes only in the corners point to tilt or the wrong spacing.',
            '<strong>Background:</strong> some gradient from light pollution or the moon is normal and can be removed. Dark corners or round dust shadows mean the flats didn’t work. See the <a href="flat-frames">flat frames guide</a>.',
            '<strong>Noise:</strong> clearly smoother than a single sub. If it isn’t, check how many frames actually made it into the stack.',
            '<strong>Black point:</strong> the histogram shouldn’t be pressed against the left edge. Clipped blacks can’t be recovered later.',
            '<strong>Signal:</strong> the target should be visible with an auto stretch, even if it’s faint.'
        ]},
        { type: 'heading', content: 'What to do before stretching' },
        { type: 'paragraph', content: 'These steps work best while the data is still linear:' },
        { type: 'steps', items: [
            'Crop away the ragged edges from stacking.',
            'Remove gradients, for example with GraXpert or DBE in PixInsight.',
            'Color calibrate, if you shot OSC or RGB.',
            'Deconvolution and noise reduction, if you use them.'
        ]},
        { type: 'paragraph', content: 'After that you stretch the image, and from then on the work is about contrast, color and detail. You can see where the data ends up in my <a href="../gallery/m31-lrgbha">LRGB and Hα Andromeda</a>.' },
        { type: 'heading', content: 'Summary' },
        { type: 'list', items: [
            'A fresh stack is linear, so it looks dark and flat. That’s expected.',
            'Use a screen stretch to look at it without changing the data.',
            'Green comes from OSC cameras and goes away with color calibration. Mono stacks are gray.',
            'Check the stars, background, noise and black point before you process.',
            'Remove gradients and color calibrate before you stretch.'
        ]}
    ]
},
{
    id: 'custom-ascom-driver-nina',
    title: 'Building Your Own ASCOM Driver',
    category: 'advanced',
    updated: '2026-11-14',
    image: 'guides/previews/custom-ascom-driver-nina.jpg',
    shortDescription: 'What goes into an ASCOM driver for your own hardware, how to talk to it over serial without freezing NINA, and how to test it before a real night.',
    link: 'guides/custom-ascom-driver-nina.html',
    detailImage: '../guides/custom-ascom-driver-nina.jpg',
    fullContent: [
        { type: 'paragraph', content: 'If you build your own hardware, like a focuser, a flat panel or a power box, it needs an ASCOM driver before NINA and other imaging software can use it. This guide covers what goes into a driver and the problems that only showed up when mine ran through real nights.' },
        { type: 'paragraph', content: '<strong>Before you start:</strong> you should be comfortable with C# and with serial communication on a microcontroller like an Arduino or an ESP32.' },
        { type: 'heading', content: 'What a driver does' },
        { type: 'paragraph', content: 'ASCOM is a set of standard interfaces for astronomy equipment. NINA knows nothing about your hardware. It only knows how to talk to a cover calibrator, a focuser or a filter wheel. The driver sits in between: it turns calls like <code>OpenCover()</code> into commands your hardware understands, and reports the state back.' },
        { type: 'heading', content: 'Getting started' },
        { type: 'steps', items: [
            'Install the <a href="https://ascom-standards.org/" target="_blank" rel="noopener">ASCOM Platform</a> and the ASCOM developer components.',
            'Create a new driver project in Visual Studio from the ASCOM driver templates.',
            'Pick the device type. The template creates a class with every method and property the interface needs, and you fill in the hardware side.'
        ]},
        { type: 'paragraph', content: 'These are the current interface versions in ASCOM Platform 7:' },
        { type: 'list', items: [
            '<strong>ICoverCalibratorV2</strong> for flat panels and dust covers',
            '<strong>IFocuserV4</strong> for focusers',
            '<strong>IFilterWheelV3</strong> for filter wheels',
            '<strong>IRotatorV4</strong> for rotators',
            '<strong>ISwitchV3</strong> for power boxes and relays',
            '<strong>ISafetyMonitorV3</strong> for weather and safety sensors'
        ]},
        { type: 'heading', content: 'How the driver is structured' },
        { type: 'paragraph', content: 'The template gives you two parts, and it helps to keep their jobs separate:' },
        { type: 'list', items: [
            '<strong>The driver class</strong> implements the ASCOM interface. NINA, the ASCOM tools and any other program that connects each get their own instance.',
            '<strong>The hardware class</strong> owns the serial port. There’s only one, shared by every connected program, and it keeps track of what the hardware is actually doing.'
        ]},
        { type: 'paragraph', content: 'That split is what lets NINA and a separate control app stay connected at the same time without fighting over the COM port.' },
        { type: 'heading', content: 'Talking to the hardware' },
        { type: 'paragraph', content: 'Keep the serial protocol simple. Short text commands with one reply per line are easy to test by hand in a serial monitor. An example exchange, where <code>&gt;</code> is sent and <code>&lt;</code> is received:' },
        { type: 'code', content: '> open\n< OPENING\n< OPEN\n> close\n< CLOSING\n< CLOSED' },
        { type: 'paragraph', content: 'The most important rule is to <strong>never make NINA wait for the hardware</strong>. In Platform 7, <code>OpenCover()</code> and <code>CloseCover()</code> should return straight away. The driver sends the command, sets <code>CoverMoving</code> to true and returns. NINA then polls <code>CoverMoving</code> and <code>CoverState</code> until the move is done. The light works the same way with <code>CalibratorChanging</code>.' },
        { type: 'paragraph', content: 'To make that work, run a background thread that reads the serial port all the time and updates the state as messages arrive. The ASCOM methods only send commands and read that state.' },
        { type: 'heading', content: 'Problems I hit with mine' },
        { type: 'paragraph', content: 'None of these showed up on the desk. They all came from real nights at the telescope.' },
        { type: 'subheading', content: 'USB serial loses messages' },
        { type: 'paragraph', content: 'Connections drop and lines get lost, especially with long cables. Retry commands that don’t get a reply, and have the hardware send important status messages a couple of times with a short delay. If one gets lost, the next one gets through.' },
        { type: 'subheading', content: 'Slow moves look like a hang' },
        { type: 'paragraph', content: 'A cover that takes a few seconds to open looks frozen if the driver hears nothing until it’s done. Send status updates while it moves so the software knows it’s still working.' },
        { type: 'subheading', content: 'The board needs time after connecting' },
        { type: 'paragraph', content: 'Many boards, like the Arduino Uno, restart when the serial port opens. Wait about 1.5 seconds before sending the first command, or it gets lost.' },
        { type: 'subheading', content: 'Ask for the state when you connect' },
        { type: 'paragraph', content: 'Right after connecting, ask the hardware where it is. Otherwise the driver can report the cover as closed while it’s actually open.' },
        { type: 'subheading', content: 'Don’t wait forever' },
        { type: 'paragraph', content: 'If a move hasn’t finished after a timeout, for example 10 seconds, stop waiting and report an error instead of leaving <code>CoverMoving</code> true forever. One lost message shouldn’t freeze the whole sequence.' },
        { type: 'heading', content: 'Settings and the setup dialog' },
        { type: 'list', items: [
            'Store the COM port and other settings with the ASCOM <strong>Profile</strong> object, not directly in the registry.',
            'Give the setup dialog a COM port dropdown with a refresh button.',
            'Make the setup dialog modal. A driver shouldn’t open windows that stay open on their own.',
            'If someone opens the setup while connected, disconnect, apply the changes, then reconnect.'
        ]},
        { type: 'heading', content: 'Testing' },
        { type: 'subheading', content: 'ConformU' },
        { type: 'paragraph', content: '<a href="https://github.com/ASCOMInitiative/ConformU" target="_blank" rel="noopener">ConformU</a> is ASCOM’s official test tool. It checks every method and property, including how the driver handles errors. Run it before anyone else uses your driver.' },
        { type: 'subheading', content: 'Break it on purpose' },
        { type: 'list', items: [
            'Unplug the USB cable in the middle of a move.',
            'Power cycle the hardware during a command.',
            'Send the same command many times quickly.',
            'Connect NINA and another program at the same time.'
        ]},
        { type: 'paragraph', content: 'The driver should come back from all of these without crashing and without leaving the hardware in a strange state.' },
        { type: 'subheading', content: 'Log everything' },
        { type: 'paragraph', content: 'Use the ASCOM TraceLogger to log every command, reply and state change. When something fails at 3 AM, the log is the only way to find out what happened.' },
        { type: 'heading', content: 'Installing it' },
        { type: 'paragraph', content: 'Drivers are registered with ASCOM by an installer, and the ASCOM developer tools can generate an Inno Setup script for it. Then connect the driver in NINA under Equipment, run a full test sequence, and leave it running overnight before you trust it.' },
        { type: 'heading', content: 'What about Alpaca?' },
        { type: 'paragraph', content: '<strong>ASCOM Alpaca</strong> is the network version of ASCOM. Instead of a Windows driver, the device answers ASCOM calls over the network, so it also works from Linux and macOS, and NINA can find Alpaca devices on its own. It’s worth a look if your hardware already has Wi-Fi, like an ESP32.' }
    ]
}
];
