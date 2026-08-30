import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';
import { AromaAuraEffect } from './AromaAuraEffect';
import { KaoriScent, EquippedFashion } from '../types';
import { getEvolutionStage, getKaoriStatusInfo, DEFAULT_EQUIPPED_FASHION } from '../data/gameData';
import './CharacterAvatar_beauty.css';

interface CharacterAvatarProps {
  level: number;
  activeScent: KaoriScent;
  equippedFashion?: EquippedFashion | null;
  equippedAccessory?: string | null;
  isSilhouette?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showDialogue?: boolean;
  dialogueText?: string;
  kaoriGauge?: number;
  isCleaningUp?: boolean;
  onTap?: () => void;
}

/**
 * 高精細・少女漫画風のキャラクター。
 * SVGではなく、HTML/CSSの多層レイヤーで髪・瞳・肌・衣装・光を描画します。
 */
export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  level,
  activeScent,
  equippedFashion = DEFAULT_EQUIPPED_FASHION,
  equippedAccessory = null,
  isSilhouette = false,
  size = 'lg',
  showDialogue = false,
  dialogueText,
  kaoriGauge = 100,
  isCleaningUp = false,
  onTap,
}) => {
  const fashion = equippedFashion || DEFAULT_EQUIPPED_FASHION;
  const isMale = fashion.gender === 'male' || fashion.gender === 'style_b';
  const stageInfo = getEvolutionStage(level);
  const stage = stageInfo.stage;
  const statusInfo = getKaoriStatusInfo(kaoriGauge);

  const isGlowingClean = kaoriGauge >= 80;
  const isNormalClean = kaoriGauge >= 50 && kaoriGauge < 80;
  const isOilyTired = kaoriGauge >= 25 && kaoriGauge < 50;
  const isDirtyStinky = kaoriGauge >= 1 && kaoriGauge < 25;
  const isSludgeMonster = kaoriGauge < 1;

  const [isBouncing, setIsBouncing] = useState(false);
  const [isWinking, setIsWinking] = useState(false);
  const [tapHearts, setTapHearts] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    return () => undefined;
  }, []);

  const handleCharacterClick = () => {
    if (isSilhouette) return;
    setIsBouncing(true);
    setIsWinking(true);
    const newHeart = {
      id: Date.now() + Math.random(),
      x: (Math.random() - 0.5) * 70,
      y: -55 - Math.random() * 35,
    };
    setTapHearts((prev) => [...prev.slice(-5), newHeart]);
    window.setTimeout(() => setIsBouncing(false), 600);
    window.setTimeout(() => setIsWinking(false), 950);
    onTap?.();
  };

  const sizeClass = `beauty-avatar--${size}`;
  const hairColor = fashion.hairColor || (isMale ? '#321d2d' : '#7d294f');
  const currentDialogue = dialogueText || statusInfo.dialogueList[0];

  if (isSilhouette) {
    return (
      <div className={`beauty-avatar ${sizeClass}`}>
        <div className="beauty-silhouette">
          <div className="beauty-silhouette__head" />
          <div className="beauty-silhouette__hair" />
          <div className="beauty-silhouette__body" />
          <span>🔒</span>
          <small>NEXT</small>
        </div>
      </div>
    );
  }

  return (
    <div className={`beauty-avatar ${sizeClass} ${isBouncing ? 'is-bouncing' : ''}`} onClick={handleCharacterClick}>
      <div className="beauty-avatar__backdrop" />

      {kaoriGauge >= 25 && (
        <AromaAuraEffect
          scent={activeScent}
          intensity={Math.max(1, Math.min(5, stage + (isGlowingClean ? 1 : 0)))}
        />
      )}

      <div className="beauty-particles" aria-hidden="true">
        <i className="particle particle--1">✦</i>
        <i className="particle particle--2">♡</i>
        <i className="particle particle--3">✧</i>
        <i className="particle particle--4">❀</i>
        <i className="particle particle--5">✦</i>
      </div>

      {isGlowingClean && <div className="beauty-halo" aria-hidden="true" />}

      <AnimatePresence>
        {isCleaningUp && (
          <motion.div
            className="beauty-cleaning-overlay"
            initial={{ opacity: 0, scale: .6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
          >
            <div className="cleaning-ring" />
            <div className="cleaning-bubbles">✦ 🫧 ✦</div>
            <strong>ピカーン！</strong>
            <span>超美肌＆いい香りに復活♡</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDialogue && currentDialogue && (
          <motion.div
            className={`beauty-dialogue ${isDirtyStinky || isSludgeMonster ? 'beauty-dialogue--bad' : ''}`}
            initial={{ opacity: 0, y: 12, scale: .9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <b>カオリ</b>
            <span>{currentDialogue}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`beauty-character ${isMale ? 'beauty-character--male' : ''} ${isWinking ? 'is-winking' : ''} ${isOilyTired ? 'is-tired' : ''} ${isDirtyStinky ? 'is-dirty' : ''} ${isSludgeMonster ? 'is-sludge' : ''}`}
        style={{
          ['--hair' as string]: hairColor,
          ['--accent' as string]: activeScent.accentColor || '#e96b9a',
        }}
      >
        {/* Long back hair */}
        <div className="hair-back">
          <span className="hair-lock hair-lock--1" />
          <span className="hair-lock hair-lock--2" />
          <span className="hair-lock hair-lock--3" />
          <span className="hair-lock hair-lock--4" />
          <span className="hair-lock hair-lock--5" />
          <span className="hair-lock hair-lock--6" />
          <span className="hair-shine hair-shine--1" />
          <span className="hair-shine hair-shine--2" />
        </div>

        {/* Neck and shoulders */}
        <div className="neck" />
        <div className="shoulders">
          <div className="outfit">
            <div className="outfit-lace outfit-lace--1" />
            <div className="outfit-lace outfit-lace--2" />
            <div className="outfit-ribbon">♡</div>
            <div className="outfit-flower flower--1" />
            <div className="outfit-flower flower--2" />
          </div>
        </div>

        {/* Face */}
        <div className="face">
          <div className="ear ear--left" />
          <div className="ear ear--right" />
          <div className="face-light face-light--forehead" />
          <div className="cheek cheek--left" />
          <div className="cheek cheek--right" />

          {/* Brows */}
          <div className="brow brow--left" />
          <div className="brow brow--right" />

          {/* Eyes */}
          <div className="eye eye--left">
            <div className="eye-white" />
            <div className="iris"><span /><i /><b /></div>
            <div className="upper-lash" />
            <div className="lower-lash" />
            <div className="eye-glass" />
          </div>
          <div className="eye eye--right">
            <div className="eye-white" />
            <div className="iris"><span /><i /><b /></div>
            <div className="upper-lash" />
            <div className="lower-lash" />
            <div className="eye-glass" />
          </div>

          {/* Nose */}
          <div className="nose"><span /></div>

          {/* Lips */}
          <div className="lips">
            <span className="lip-top" />
            <span className="lip-bottom" />
            <i />
          </div>

          {/* Front bangs */}
          <div className="bangs">
            <span className="bang bang--1" />
            <span className="bang bang--2" />
            <span className="bang bang--3" />
            <span className="bang bang--4" />
            <span className="bang bang--5" />
            <span className="bang bang--6" />
            <span className="bang-highlight" />
          </div>

          {fashion.accessory === 'bath_glasses' && (
            <div className="glasses">
              <span /><span /><i />
            </div>
          )}

          {fashion.accessory === 'heart_blush' && (
            <div className="face-hearts"><span>♡</span><span>♡</span></div>
          )}
        </div>

        {/* Hair ornament */}
        <div className="hair-ornament">
          <span className="ornament-flower">✿</span>
          <span className="ornament-gem" />
          <span className="ornament-ribbon ornament-ribbon--1" />
          <span className="ornament-ribbon ornament-ribbon--2" />
        </div>

        {/* Angel ring */}
        {isGlowingClean && <div className="angel-ring" />}

        {isDirtyStinky && <div className="dirty-fumes">〰　💨　〰</div>}
        {isSludgeMonster && <div className="sludge-fumes">☠　〰　☠</div>}
      </div>

      {tapHearts.map((h) => (
        <motion.div
          key={h.id}
          className="tap-heart"
          initial={{ opacity: 1, y: 0, scale: .6 }}
          animate={{ opacity: 0, y: h.y, scale: 1.35 }}
          transition={{ duration: .9, ease: 'easeOut' }}
          style={{ left: `calc(50% + ${h.x}px)` }}
        >
          <Heart fill="currentColor" />
          <span>きゅん♡</span>
        </motion.div>
      ))}
    </div>
  );
};

export default CharacterAvatar;
