// Help.js
import React from "react";
import "../Assests/css/Help.css";

const Help = () => {
  return (
    <div className="help-container">
      <h1>Roadside Assistance & Safety Guide</h1>

      <p className="help-intro">
        If your vehicle breaks down, your safety should always be your first
        priority. Follow the guidelines below to protect yourself and other road
        users while waiting for assistance.
      </p>

      <section className="faq-section">
        <h2>Frequently Asked Questions</h2>

        <div className="faq-item">
          <h3>1. What should I do if my vehicle breaks down?</h3>
          <p>
            Move your vehicle to the side of the road or a safe location if it
            can be driven safely. Switch on the hazard warning lights, apply the
            parking brake, and place a reflective warning triangle behind the
            vehicle whenever it is safe to do so.
          </p>
        </div>

        <div className="faq-item">
          <h3>2. When should I remain inside my vehicle?</h3>
          <p>
            If you are on a busy highway, expressway, or in heavy traffic,
            remain inside the vehicle with your seat belt fastened unless it is
            unsafe to do so. Exit only when you can move to a safe location away
            from moving traffic.
          </p>
        </div>

        <div className="faq-item">
          <h3>3. What information should I provide while requesting assistance?</h3>
          <p>
            Provide your exact location (or nearest landmark), vehicle
            registration number, vehicle make and model, the nature of the
            breakdown, and your contact number so assistance can reach you
            quickly.
          </p>
        </div>

        <div className="faq-item">
          <h3>4. What should I do in case of an accident or medical emergency?</h3>
          <p>
            Call the appropriate emergency services immediately. If anyone is
            injured, avoid moving them unless there is an immediate danger such
            as fire or heavy traffic.
          </p>
        </div>

        <div className="faq-item">
          <h3>5. How can I reduce the chances of a vehicle breakdown?</h3>
          <p>
            Regularly service your vehicle, maintain proper tyre pressure, check
            engine oil, coolant, battery condition, and ensure all lights and
            brakes are functioning correctly before long journeys.
          </p>
        </div>
      </section>

      <section className="tips-section">
        <h2>Road Safety Tips</h2>

        <ul className="tips-list">
          <li>Turn on your hazard warning lights immediately.</li>
          <li>Park your vehicle away from moving traffic whenever possible.</li>
          <li>Use reflective warning triangles or safety cones if available.</li>
          <li>Wear a reflective safety jacket during night-time emergencies.</li>
          <li>Avoid standing in front of or behind the disabled vehicle.</li>
          <li>Keep important emergency numbers saved on your phone.</li>
          <li>Carry a first-aid kit, torch, jumper cables, and basic tools.</li>
          <li>Do not attempt repairs on high-speed roads unless it is completely safe.</li>
          <li>Follow all traffic police instructions and road safety regulations.</li>
        </ul>
      </section>

      <section className="contact-options">
        <h2>Emergency Assistance</h2>

        <p>
          For police assistance, medical emergencies, or fire-related incidents,
          contact the appropriate national emergency helpline immediately.
        </p>

        <p><strong>National Emergency:</strong> 112</p>
        <p><strong>Ambulance:</strong> 108</p>
        <p><strong>Police:</strong> 100 (or 112 where applicable)</p>
        <p><strong>Fire:</strong> 101</p>

      </section>
    </div>
  );
};

export default Help;