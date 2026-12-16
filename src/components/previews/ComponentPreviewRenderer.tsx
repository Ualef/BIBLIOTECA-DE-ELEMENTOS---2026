import React from 'react';
import { ComponentConfig, ComponentItem, ThemeMode } from '../../types/catalog';
import { BannerAndHeadlinePreview } from './BannerAndHeadlinePreviews';
import { BonusPreview } from './BonusPreviews';
import { ButtonPreview } from './ButtonPreviews';
import { CardPreview } from './CardPreviews';
import { FaqPreview } from './FaqPreviews';
import { InputPreview } from './InputPreviews';
import { NavigationPreview } from './NavigationPreviews';
import { AnimationPreview } from './AnimationPreviews';
import { BackgroundPreview } from './BackgroundPreviews';
import { PricingAndSubPreview } from './PricingAndSubPreviews';
import { PopupPreview } from './PopupPreviews';
import { TestimonialPreview } from './TestimonialPreviews';
import { WhatsAppPreview } from './WhatsAppPreviews';
import { IllustrationPreview } from './IllustrationPreviews';
import { FooterPreview } from './FooterPreviews';
import { ComparisonPreview } from './ComparisonPreviews';
import { RiskZeroPreview } from './RiskZeroPreviews';
import { InteractivityPreview } from './InteractivityPreviews';
import { GuaranteePreview } from './GuaranteePreviews';
import { ScrollPreview } from './ScrollPreviews';
import { ScrollCtaPreview } from './ScrollCtaPreviews';
import { HeroPreview } from './HeroPreviews';
import { QuizFunnelPreview } from './QuizFunnelPreviews';
import { AuthorityLogosPreview } from './AuthorityLogosPreviews';
import { LeadFormsPreview } from './LeadFormsPreviews';

interface ComponentPreviewRendererProps {
  item: ComponentItem;
  config: ComponentConfig;
  theme: ThemeMode;
  onToast: (msg: string) => void;
}

export const ComponentPreviewRenderer: React.FC<ComponentPreviewRendererProps> = ({
  item,
  config,
  theme,
  onToast,
}) => {
  switch (item.category) {
    case 'buttons':
      return <ButtonPreview templateKey={item.templateKey} config={config} onToast={onToast} />;
    case 'navigation':
      return <NavigationPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'cards':
      return <CardPreview templateKey={item.templateKey} config={config} theme={theme} />;
    case 'inputs':
      return <InputPreview templateKey={item.templateKey} onToast={onToast} />;
    case 'pricing':
    case 'subscriptions':
      return <PricingAndSubPreview templateKey={item.templateKey} onToast={onToast} />;
    case 'banners':
    case 'headlines':
      return <BannerAndHeadlinePreview templateKey={item.templateKey} onToast={onToast} />;
    case 'heroes':
      return <HeroPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'testimonials':
      return <TestimonialPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'popups':
      return <PopupPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'faq':
      return <FaqPreview templateKey={item.templateKey} config={config} onToast={onToast} />;
    case 'bonuses':
      return <BonusPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'whatsapp':
      return <WhatsAppPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'illustrations':
      return <IllustrationPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'risk-zero':
      return <RiskZeroPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'interactivity':
      return <InteractivityPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'quiz-funnels':
      return <QuizFunnelPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'authority-logos':
      return <AuthorityLogosPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'lead-forms':
      return <LeadFormsPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'guarantees':
      return <GuaranteePreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'footers':
      return <FooterPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'comparisons':
      return <ComparisonPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'animations':
      return <AnimationPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'scroll':
      return <ScrollPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'scroll-ctas':
      return <ScrollCtaPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    case 'backgrounds':
      return <BackgroundPreview templateKey={item.templateKey} config={config} theme={theme} onToast={onToast} />;
    default:
      return null;
  }
};
