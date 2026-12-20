import { useLocale, useTranslations } from 'next-intl';
import { Container } from '@/components/layout/Container';
import { Photograph } from '@/components/photography/Photograph';
import { buttonClassName } from '@/components/ui/Button';
import { DisplayText } from '@/components/ui/Heading';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Icon } from '@/components/ui/Icon';
import { RichText } from '@/components/ui/RichText';
import { TrackedLink } from '@/components/ui/TrackedLink';
import type { HeroSection as HeroContent, Resume } from '@/types/content';
import './HeroSection.scss';

/** Introduction: location, h1 with localized italic emphasis, bio, CTAs and the featured photo. */
export function HeroSection({ hero, resume }: { hero: HeroContent; resume: Resume }) {
  const t = useTranslations('accessibility');
  const locale = useLocale();
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <Container className="hero__grid">
        <div className="hero__text">
          <Eyebrow items={[hero.location, hero.coordinates]} className="hero__eyebrow" />
          <DisplayText as="h1" size="xl" id="hero-heading" className="hero__heading">
            <RichText document={hero.heading} variant="inline" />
          </DisplayText>
          <p className="hero__bio">{hero.bio}</p>
          <div className="hero__actions">
            <TrackedLink
              href={resume.url}
              className={buttonClassName({ variant: 'solid' })}
              event={{ name: 'resume_download', params: { locale } }}
            >
              {hero.resumeLabel} <span className="visually-hidden">{t('downloadFile')}</span>
            </TrackedLink>
            <TrackedLink
              href="#photography"
              className={buttonClassName({ variant: 'line' })}
              event={{ name: 'photography_navigate', params: { source: 'hero' } }}
            >
              {hero.photographyLinkLabel}
              <Icon name="arrow-down" />
            </TrackedLink>
          </div>
        </div>
        <Photograph
          photo={hero.featuredPhotograph}
          index={1}
          showIndex={false}
          frame="portrait"
          preload
          sizes="(min-width: 55rem) 40vw, 100vw"
          className="hero__photo"
        />
      </Container>
    </section>
  );
}
