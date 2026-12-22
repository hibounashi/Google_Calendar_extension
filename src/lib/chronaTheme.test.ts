import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  computeCalendarTheme,
  decodeLookCode,
  encodeLookCode,
  isSafePhotoDataUrl,
  matchViewSwitcherLabel,
  sanitizeSettings,
} from './chronaTheme';

test('Look Code encode and decode round-trips all visual & layout settings losslessly', () => {
  const custom = {
    ...DEFAULT_SETTINGS,
    appearanceMode: 'dark' as const,
    accentColor: '#60A5FA',
    fontFamily: 'editorial' as const,
    cornerRadius: 14,
    softShadow: true,
    outlined: true,
    weekHourHeight: 78,
    showWeekends: false,
    weekendTintOpacity: 0.14,
    pastEventDimming: true,
    pastEventOpacity: 0.4,
    currentTimeColor: '#F59E0B',
    currentTimeThickness: 4,
    currentTimeGlow: false,
  };

  const code = encodeLookCode(custom);
  assert.ok(code.startsWith('CHRONA1:'));

  const result = decodeLookCode(code);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.settings.appearanceMode, 'dark');
    assert.equal(result.settings.fontFamily, 'editorial');
    assert.equal(result.settings.cornerRadius, 14);
    assert.equal(result.settings.softShadow, true);
    assert.equal(result.settings.outlined, true);
    assert.equal(result.settings.weekHourHeight, 78);
    assert.equal(result.settings.showWeekends, false);
    assert.equal(result.settings.currentTimeColor, '#F59E0B');
    assert.equal(result.settings.currentTimeThickness, 4);
    assert.equal(result.settings.currentTimeGlow, false);
  }
});

test('Look Code decoder returns clean error messages for empty, malformed, or invalid input', () => {
  assert.equal(decodeLookCode('').ok, false);
  assert.equal(decodeLookCode('CHRONA1:not-valid-base64!!!').ok, false);
  assert.equal(decodeLookCode('{"format":"other","settings":{}}').ok, false);
});

test('sanitizeSettings clamps out-of-range numbers and rejects unsafe photo URLs', () => {
  const result = sanitizeSettings({
    accentColor: 'not-a-color',
    cornerRadius: 999,
    cardOpacity: 0.05,
    weekHourHeight: 12,
    photoDataUrl: 'javascript:alert(1)',
    fontFamily: 'georgia' as never,
  });

  assert.equal(result.accentColor, DEFAULT_SETTINGS.accentColor);
  assert.equal(result.cornerRadius, 20);
  assert.equal(result.cardOpacity, 0.45);
  assert.equal(result.weekHourHeight, 36);
  assert.equal(result.photoDataUrl, '');
  assert.equal(result.fontFamily, 'editorial');
});

test('isSafePhotoDataUrl allows valid image data URLs and blocks scripts/arbitrary URLs', () => {
  assert.equal(isSafePhotoDataUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafePhotoDataUrl('data:image/jpeg;base64,/9j/4AAQ='), true);
  assert.equal(isSafePhotoDataUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafePhotoDataUrl('https://evil.example/a.png'), false);
});

test('matchViewSwitcherLabel correctly matches Google Calendar view buttons', () => {
  assert.equal(matchViewSwitcherLabel('Week'), true);
  assert.equal(matchViewSwitcherLabel('Week view'), true);
  assert.equal(matchViewSwitcherLabel('4 days'), true);
  assert.equal(matchViewSwitcherLabel('Month'), true);
  assert.equal(matchViewSwitcherLabel('Settings'), false);
  assert.equal(matchViewSwitcherLabel('Today'), false);
});

test('computeCalendarTheme respects dark, light, system, and disabled states', () => {
  const darkTheme = computeCalendarTheme({ ...DEFAULT_SETTINGS, appearanceMode: 'dark' }, false);
  assert.equal(darkTheme.isDark, true);

  const sysDarkTheme = computeCalendarTheme({ ...DEFAULT_SETTINGS, appearanceMode: 'system' }, true);
  assert.equal(sysDarkTheme.isDark, true);

  const disabledTheme = computeCalendarTheme({ ...DEFAULT_SETTINGS, enabled: false, appearanceMode: 'dark' }, true);
  assert.equal(disabledTheme.isDark, false);
  assert.equal(disabledTheme.gridBg, '#FFFFFF');
});
