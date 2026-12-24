import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

export default function ChatDoodleBackground({ isDark = false }) {
  const stroke = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(148, 163, 184, 0.16)';

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 640"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Top-left speech bubble */}
        <Path
          d="M36 68 C36 56 46 48 58 48 L88 48 C100 48 110 56 110 68 L110 86 C110 98 100 106 88 106 L60 106 L44 118 L48 104 C40 100 36 93 36 86 Z"
          stroke={stroke}
          strokeWidth={1.6}
          fill="none"
        />
        <Circle cx="60" cy="77" r="2.2" fill={stroke} />
        <Circle cx="73" cy="77" r="2.2" fill={stroke} />
        <Circle cx="86" cy="77" r="2.2" fill={stroke} />

        {/* Top-right sparkle star & crescent */}
        <Path
          d="M286 56 L290 68 L302 72 L290 76 L286 88 L282 76 L270 72 L282 68 Z"
          stroke={stroke}
          strokeWidth={1.5}
          fill="none"
        />
        <Circle cx="322" cy="112" r="14" stroke={stroke} strokeWidth={1.5} fill="none" />
        <Path
          d="M316 114 C319 119 325 119 328 114"
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx="317" cy="108" r="1.5" fill={stroke} />
        <Circle cx="327" cy="108" r="1.5" fill={stroke} />

        {/* Mid-left heart & paper plane */}
        <Path
          d="M44 218 C44 208 56 203 63 211 C70 203 82 208 82 218 C82 230 63 242 63 242 C63 242 44 230 44 218 Z"
          stroke={stroke}
          strokeWidth={1.5}
          fill="none"
        />
        <Path
          d="M294 210 L332 196 L318 234 L310 218 Z"
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
          fill="none"
        />

        {/* Center subtle chat outline */}
        <Path
          d="M150 286 C150 276 158 270 168 270 L196 270 C206 270 214 276 214 286 L214 302 C214 312 206 318 196 318 L184 318 L172 328 L174 318 L168 318 C158 318 150 312 150 302 Z"
          stroke={stroke}
          strokeWidth={1.5}
          fill="none"
        />

        {/* Mid-right coffee / envelope */}
        <Path
          d="M276 356 L324 356 L324 388 L276 388 Z"
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
          fill="none"
        />
        <Path
          d="M276 358 L300 374 L324 358"
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
          fill="none"
        />

        {/* Lower-left headphones / sparkles */}
        <Path
          d="M42 414 C42 396 56 384 72 384 C88 384 102 396 102 414"
          stroke={stroke}
          strokeWidth={1.6}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M42 410 L48 410 L48 430 L42 430 Z M96 410 L102 410 L102 430 L96 430 Z"
          stroke={stroke}
          strokeWidth={1.5}
          fill="none"
        />
        <Circle cx="184" cy="442" r="10" stroke={stroke} strokeWidth={1.4} fill="none" />
        <Circle cx="132" cy="144" r="6" stroke={stroke} strokeWidth={1.4} fill="none" />
        <Circle cx="230" cy="154" r="4" stroke={stroke} strokeWidth={1.4} fill="none" />

        {/* Bottom speech & stars */}
        <Path
          d="M66 532 L98 532 L98 556 L78 556 L68 564 L70 556 L66 556 Z"
          stroke={stroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
          fill="none"
        />
        <Path
          d="M286 520 L290 532 L302 536 L290 540 L286 552 L282 540 L270 536 L282 532 Z"
          stroke={stroke}
          strokeWidth={1.5}
          fill="none"
        />
        <Circle cx="212" cy="576" r="7" stroke={stroke} strokeWidth={1.4} fill="none" />
      </Svg>
    </View>
  );
}
