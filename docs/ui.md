Look: "match day under the lights". Energetic, clean and confident. Football, badminton and cricket.

Colors (CSS variables in the Tailwind v4 @theme)
Dark theme only, built on deep teal-green. Never pure black. No light mode or theme toggle.
night     #0B1F1C  page background
surface   #12302A  cards, navbar, inputs
raised    #1A3F36  modals, dropdowns, hover
line      #2A5247  decorative borders and dividers
edge      #5F8F7F  input borders
lime      #BEF264  primary buttons and highlights, with night text
teal      #5EEAD4  links, active states, focus ring
chalk     #EAF5EC  main text
muted     #A3BDB0  secondary text
amber     #FCD34D  warnings and pending status
coral     #FCA5A5  errors and cancelled status
Separate layers with surface colors and borders more than shadows. Status badges always show text.
Set color-scheme: dark so native date pickers and scrollbars match.

Fonts (next/font/google)
Headings and big numbers: Unbounded, 600-800
Body and UI: Manrope, 400-700
Type scale: 14, 16, 20, 24, 32, 48, 64px. Headings scale down on mobile.

Layout
8px spacing grid (4px for small gaps). max-w-7xl. Card radius 16px, buttons fully rounded. Soft shadows.

Sport details
Draw pitch and badminton court lines with light CSS/SVG. Faint mowed-grass stripes on the hero and footer. Time slots look like match tickets. Use only free-to-use photos, with next/image and alt text.

Home page
1. Hero: headline, search by location, sport and date, one lime CTA
2. Sport tiles: football, badminton, cricket
3. Featured turfs from the database
4. How booking works in 3 steps
5. Owner CTA, then footer

Motion
Framer Motion: short fade and rise on entry, small card hover lift, 150-300ms. Respect reduced motion.

Quality
Visible focus states, 44px touch targets, WCAG AA contrast, no horizontal scroll at 360px. No fake statistics or testimonials, no random gradients, no emoji as icons.
