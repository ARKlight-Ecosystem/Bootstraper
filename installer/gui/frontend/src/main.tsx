import { render } from 'preact';
import './index.css';
import { App } from './App';
import { bootShell } from './lib/shell';

bootShell();
render(<App />, document.getElementById('root')!);
