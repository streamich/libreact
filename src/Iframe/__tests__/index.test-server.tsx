import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect} from 'chai';
import {Iframe} from '..';

describe('<Iframe> SSR', () => {
  it('renders the host without accessing a document', () => {
    expect(renderToStaticMarkup(h(Iframe, {title: 'Preview'}, 'Child')))
      .to.equal('<iframe title="Preview"></iframe>');
  });
});
