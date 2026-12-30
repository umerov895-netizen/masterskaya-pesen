import React from 'react';
import FluidRipples from './src/fluid-ripples/fluid-ripples';
import './style.css';

export default function App() {
  return (
    <main className="site">
      <div className="fluid-background">
        <FluidRipples height="100%" />
      </div>

      <header className="header">
        <a className="logo" href="#">♫ Мастерская песен</a>
        <a className="order-button" href="https://t.me/give_a_song">
          Заказать песню ↗
        </a>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">✦ МУЗЫКА С ТВОЕЙ ИСТОРИЕЙ</span>
          <h1>
            Твои чувства.<br />
            Твоя история.<br />
            <span>Твоя песня.</span>
          </h1>
          <p>
            Превратим воспоминания, эмоции и важные моменты
            в уникальную песню, созданную специально для тебя.
          </p>
          <a className="main-button" href="https://t.me/give_a_song">
            ♫ Создать свою песню
          </a>
        </div>

        <div className="microphone">
          <div className="mic-glow"></div>
          <div className="mic-body">
            <div className="mic-grill"></div>
          </div>
          <div className="mic-stand"></div>
          <div className="mic-base"></div>
          <div className="sound-waves">
            {Array.from({ length: 19 }, (_, i) => (
              <span key={i} style={{ '--i': i }} />
            ))}
          </div>
        </div>
      </section>

      <section className="services">
        <span className="eyebrow">НАШЕ ТВОРЧЕСТВО</span>
        <h2>Истории, которые становятся музыкой</h2>
        <div className="service-grid">
          <article className="glass-card">
            <span>♥</span>
            <h3>Песня в подарок</h3>
            <p>Особенный подарок для дорогого человека.</p>
          </article>
          <article className="glass-card">
            <span>✧</span>
            <h3>Ваша история</h3>
            <p>Превратим ваши воспоминания в песню.</p>
          </article>
          <article className="glass-card">
            <span>♫</span>
            <h3>Авторская песня</h3>
            <p>Музыка и настроение по твоей идее.</p>
          </article>
        </div>
      </section>

      <footer>
        <span>♫ Мастерская песен</span>
        <a href="https://t.me/give_a_song">Связаться в Telegram ↗</a>
      </footer>
    </main>
  );
}
