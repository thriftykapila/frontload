import { describe, it, expect, beforeEach, vi } from 'vitest';

// minimal DOM shim for the head manager (node env)
function mockDom() {
  const head = { children: [], appendChild(el){ this.children.push(el); el._parent=this; }, querySelector(sel){
    const m = sel.match(/meta\[(.+?)="(.+?)"\]/); const lk = sel.match(/link\[rel="(.+?)"\]/);
    if (m) return this.children.find((c)=>c.tag==='meta'&&c.attrs[m[1]]===m[2])||null;
    if (lk) return this.children.find((c)=>c.tag==='link'&&c.attrs.rel===lk[1])||null;
    return null;
  } };
  function mk(tag){ return { tag, attrs:{}, _text:'', id:'', type:'', setAttribute(k,v){this.attrs[k]=v;}, getAttribute(k){return this.attrs[k];}, set textContent(v){this._text=v;}, get textContent(){return this._text;}, remove(){ const i=head.children.indexOf(this); if(i>=0) head.children.splice(i,1); } }; }
  global.document = {
    head, title: '',
    createElement: (tag) => mk(tag),
    getElementById: (id) => head.children.find((c)=>c.id===id) || null,
  };
}

describe('seo head manager', () => {
  beforeEach(() => { vi.resetModules(); mockDom(); });

  it('sets title, description and canonical for an article', async () => {
    const { applyHead } = await import('../lib/seo.js');
    applyHead({ title: 'Test Article', description: 'A description', path: '/articles/test' });
    expect(document.title).toContain('Test Article');
    expect(document.title).toContain('Frontload');
    const desc = document.head.querySelector('meta[name="description"]');
    expect(desc.getAttribute('content')).toBe('A description');
    const canon = document.head.querySelector('link[rel="canonical"]');
    expect(canon.getAttribute('href')).toContain('/articles/test');
  });

  it('injects and removes JSON-LD', async () => {
    const { applyHead, resetHead } = await import('../lib/seo.js');
    applyHead({ title: 'X', jsonLd: { '@type': 'Article' } });
    expect(document.getElementById('ffm-jsonld-dynamic')).toBeTruthy();
    resetHead();
    expect(document.getElementById('ffm-jsonld-dynamic')).toBeFalsy();
  });
});
