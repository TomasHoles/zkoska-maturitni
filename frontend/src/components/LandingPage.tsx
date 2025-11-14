import React from 'react';
import { Link } from 'react-router-dom';
import Prism from './Prism';
import Icon from './Icon';
import '../styles/LandingPage.css';

const LandingPage: React.FC = () => {
  const features = [
    {
      icon: 'trending-up',
      title: 'Sledování transakcí',
      description: 'Zaznamenávejte všechny příjmy a výdaje na jednom místě. Filtrujte, třiďte a vyhledávejte kdykoliv potřebujete.'
    },
    {
      icon: 'pie-chart',
      title: 'Detailní analytika',
      description: 'Přehledné grafy a statistiky vám ukážou, kam vaše peníze skutečně jdou. Objevte své finanční návyky.'
    },
    {
      icon: 'target',
      title: 'Správa rozpočtů',
      description: 'Nastavte si měsíční limity pro jednotlivé kategorie a sledujte jejich plnění v reálném čase.'
    },
    {
      icon: 'repeat',
      title: 'Opakující se platby',
      description: 'Automaticky sledujte pravidelné výdaje jako nájemné, předplatné nebo pojištění. Nikdy nezapomenete.'
    },
    {
      icon: 'award',
      title: 'Finanční cíle',
      description: 'Stanovte si cíle a sledujte jejich plnění. Motivace k úsporám nikdy nebyla jednodušší.'
    },
    {
      icon: 'download',
      title: 'Export dat',
      description: 'Exportujte své finance do CSV nebo PDF. Vaše data jsou vždy vaše a dostupná offline.'
    }
  ];

  const steps = [
    {
      number: 1,
      title: 'Zaregistrujte se zdarma',
      description: 'Stačí uživatelské jméno a heslo. Žádné zbytečné údaje.'
    },
    {
      number: 2,
      title: 'Přidejte transakce',
      description: 'Zaznamenávejte příjmy a výdaje průběžně nebo je naimportujte.'
    },
    {
      number: 3,
      title: 'Mějte přehled',
      description: 'Sledujte grafy, statistiky a vždy víte, jak na tom jste.'
    }
  ];

  return (
    <div className="landing-page">
      {/* Prism Background */}
      <div className="dither-background">
        <Prism
          animationType="rotate"
          timeScale={0.5}
          height={3.5}
          baseWidth={5.5}
          scale={3.6}
          hueShift={0.46}
          colorFrequency={2.15}
          noise={0}
          glow={1}
        />
      </div>

      {/* Hero sekce */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Plutoa</h1>
          <p className="hero-tagline">Konečně mějte své peníze pod kontrolou</p>
          <p className="hero-description">
            Zapomeňte na složité tabulky a zmatené účtenky. 
            S Plutoa víte vždy, kam peníze jdou a kolik vám jich zbývá.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="button-primary">
              Začít zdarma
            </Link>
            <Link to="/login" className="button-secondary">
              Přihlásit se
            </Link>
          </div>
          
          {/* Stats */}
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-number">10+</div>
              <div className="stat-label">Kategorií výdajů</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">100%</div>
              <div className="stat-label">Zdarma navždy</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Přístup odkudkoliv</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features sekce */}
      <section className="features-section">
        <div className="container">
          <h2>Vše, co potřebujete pro správu financí</h2>
          <p className="section-subtitle">
            Komplexní nástroje pro sledování, plánování a analýzu vašich osobních financí
          </p>
          
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  <Icon name={feature.icon} size={32} color="var(--accent-primary)" />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works-section">
        <div className="container">
          <h2>Jak to funguje?</h2>
          <p className="section-subtitle">
            Tři jednoduché kroky k lepší finanční budoucnosti
          </p>
          
          <div className="steps-grid">
            {steps.map((step, index) => (
              <div key={index} className="step-card">
                <div className="step-number">{step.number}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="security-section">
        <div className="container">
          <div className="security-content">
            <div className="security-icon">
              <Icon name="shield" size={80} color="var(--accent-primary)" />
            </div>
            <div className="security-text">
              <h2>Vaše data jsou v bezpečí</h2>
              <p>
                Používáme moderní šifrovací protokoly a bezpečnostní standardy. 
                Vaše osobní finanční data jsou chráněna pomocí JWT autentizace 
                a jsou uložena na zabezpečených serverech.
              </p>
              <ul className="security-features">
                <li>
                  <Icon name="check-circle" size={20} color="#10B981" />
                  <span>End-to-end šifrování</span>
                </li>
                <li>
                  <Icon name="check-circle" size={20} color="#10B981" />
                  <span>Bezpečné přihlášení (JWT)</span>
                </li>
                <li>
                  <Icon name="check-circle" size={20} color="#10B981" />
                  <span>Pravidelné bezpečnostní aktualizace</span>
                </li>
                <li>
                  <Icon name="check-circle" size={20} color="#10B981" />
                  <span>Vaše data nikdy neprodáváme</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Začněte už dnes</h2>
          <p>Připojte se k uživatelům, kteří mají své finance pod kontrolou</p>
          <div className="cta-buttons">
            <Link to="/register" className="button-primary button-large">
              Vytvořit účet zdarma
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;