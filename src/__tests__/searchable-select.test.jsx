// @vitest-environment jsdom
import './setup.jsdom.js';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import SearchableSelect from '../components/ui/SearchableSelect.jsx';

const OPTS = Array.from({ length: 12 }, (_, i) => ({ value: 'id' + i, label: 'Option ' + i }));

describe('SearchableSelect', () => {
  let container, root;
  beforeEach(() => { container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container); });
  afterEach(() => { act(() => root.unmount()); container.remove(); });

  function render(props) {
    act(() => root.render(React.createElement(SearchableSelect, { value: 'id0', onChange: () => {}, options: OPTS, ariaLabel: 'Pick', ...props })));
  }

  it('shows the selected label on the trigger', () => {
    render({});
    expect(container.querySelector('button[aria-haspopup="listbox"]').textContent).toMatch(/Option 0/);
  });

  it('opens a listbox with a search box for long lists', () => {
    render({});
    act(() => container.querySelector('button[aria-haspopup="listbox"]').click());
    expect(container.querySelector('[role="listbox"]')).toBeTruthy();
    expect(container.querySelector('input[aria-label="Filter options"]')).toBeTruthy();
    expect(container.querySelectorAll('[role="option"]').length).toBe(12);
  });

  it('filters options by the search query', () => {
    render({});
    act(() => container.querySelector('button[aria-haspopup="listbox"]').click());
    const input = container.querySelector('input[aria-label="Filter options"]');
    act(() => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(input, 'Option 1'); input.dispatchEvent(new Event('input', { bubbles: true })); });
    const labels = Array.from(container.querySelectorAll('[role="option"]')).map((o) => o.textContent);
    // "Option 1", "Option 10", "Option 11" match
    expect(labels.length).toBe(3);
  });

  it('calls onChange when an option is clicked', () => {
    const onChange = vi.fn();
    render({ onChange });
    act(() => container.querySelector('button[aria-haspopup="listbox"]').click());
    const opt = Array.from(container.querySelectorAll('[role="option"]')).find((o) => /Option 5/.test(o.textContent));
    act(() => opt.click());
    expect(onChange).toHaveBeenCalledWith('id5');
  });

  it('hides the search box for short lists', () => {
    render({ options: OPTS.slice(0, 4) });
    act(() => container.querySelector('button[aria-haspopup="listbox"]').click());
    expect(container.querySelector('input[aria-label="Filter options"]')).toBeFalsy();
  });
});
