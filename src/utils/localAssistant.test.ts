import test from 'node:test';
import assert from 'node:assert/strict';
import { answerPortfolioQuestion } from './localAssistant';

test('answerPortfolioQuestion answers project queries accurately', () => {
  const copyforge = answerPortfolioQuestion('Tell me about CopyForge');
  assert.ok(copyforge.includes('IBM ThinkFest 2026'));
  assert.ok(copyforge.includes('Groq API'));
  assert.ok(copyforge.includes('thinkfest_final'));

  const parkiq = answerPortfolioQuestion('How does ParkIQ prevent double booking?');
  assert.ok(parkiq.includes('Razorpay'));
  assert.ok(parkiq.includes('think-fest-1.onrender.com'));
});

test('answerPortfolioQuestion answers internships, education, skills, and contact', () => {
  const tata = answerPortfolioQuestion('Tell me about the Tata Steel internship');
  assert.ok(tata.includes('35%'));
  assert.ok(tata.includes('.NET'));

  const edu = answerPortfolioQuestion('What is his education and CGPA?');
  assert.ok(edu.includes('Arka Jain University'));
  assert.ok(edu.includes('9.6 / 10'));

  const dsa = answerPortfolioQuestion('What is his LeetCode DSA count?');
  assert.ok(dsa.includes('400+'));
  assert.ok(dsa.includes('Java'));

  const contact = answerPortfolioQuestion('How can I email or hire him?');
  assert.ok(contact.includes('nrndpsh@gmail.com'));
  assert.ok(contact.includes('linkedin.com/in/deepesh-np'));

  const sih = answerPortfolioQuestion('Tell me about his SIH 2026 win');
  assert.ok(sih.includes('SIH 2026 Internal Hackathon'));
  assert.ok(sih.includes('1st Place'));
});

test('answerPortfolioQuestion gives grounded guidance for unknown queries', () => {
  const unknown = answerPortfolioQuestion('What is his favorite pizza topping?');
  assert.ok(unknown.includes('nrndpsh@gmail.com'));
  assert.ok(unknown.includes('CopyForge'));
});
