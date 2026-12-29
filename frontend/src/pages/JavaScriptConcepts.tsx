import { useState } from 'react';

export default function JavaScriptConcepts() {
  const [eventOutput, setEventOutput] = useState<string[]>([]);
  const [hoistingOutput, setHoistingOutput] = useState('');
  const [asyncOutput, setAsyncOutput] = useState<string[]>([]);

  // EVENT LOOP DEMONSTRATION
  const demonstrateEventLoop = () => {
    setEventOutput([]);

    const output: string[] = [];

    output.push('1. Synchronous code starts');

    setTimeout(() => {
      setEventOutput((previous) => [
        ...previous,
        '3. setTimeout callback executes (Macrotask)',
      ]);
    }, 0);

    Promise.resolve().then(() => {
      setEventOutput((previous) => [
        ...previous,
        '2. Promise callback executes (Microtask)',
      ]);
    });

    output.push('Synchronous code ends');

    setEventOutput(output);
  };

  // HOISTING DEMONSTRATION
  const demonstrateHoisting = () => {
    var student = 'CampusBite Student';

    let foodItem = 'Pizza';

    const project = 'CampusBite';

    setHoistingOutput(
      `var: ${student}\nlet: ${foodItem}\nconst: ${project}\n\nvar declarations are hoisted and initialized with undefined. let and const are hoisted but cannot be accessed before initialization.`
    );
  };

  // CALLBACK DEMONSTRATION
  const getOrderWithCallback = (
    callback: (message: string) => void
  ) => {
    setTimeout(() => {
      callback('Order received using a callback.');
    }, 1000);
  };

  // PROMISE DEMONSTRATION
  const getOrderWithPromise = (): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve('Order received using a Promise.');
      }, 1000);
    });
  };

  const demonstrateAsync = async () => {
    setAsyncOutput(['Processing order...']);

    getOrderWithCallback((message) => {
      setAsyncOutput((previous) => [...previous, message]);
    });

    try {
      const message = await getOrderWithPromise();

      setAsyncOutput((previous) => [...previous, message]);
    } catch {
      setAsyncOutput((previous) => [
        ...previous,
        'Something went wrong.',
      ]);
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '900px', margin: 'auto' }}>
      <h1>CampusBite JavaScript Concepts</h1>

      <p>
        Practical demonstrations of important JavaScript concepts used
        in the CampusBite application.
      </p>

      <hr />

      <h2>1. JavaScript Event Loop</h2>

      <p>
        The Event Loop manages synchronous code, Promises and
        setTimeout callbacks.
      </p>

      <button onClick={demonstrateEventLoop}>
        Run Event Loop Demo
      </button>

      {eventOutput.map((item, index) => (
        <p key={index}>{item}</p>
      ))}

      <hr />

      <h2>2. JavaScript Hoisting</h2>

      <p>
        Hoisting is JavaScript's behaviour of processing declarations
        before executing code.
      </p>

      <button onClick={demonstrateHoisting}>
        Run Hoisting Demo
      </button>

      {hoistingOutput && (
        <pre style={{ whiteSpace: 'pre-wrap' }}>
          {hoistingOutput}
        </pre>
      )}

      <hr />

      <h2>3. Promises vs Callbacks</h2>

      <p>
        Both callbacks and Promises can handle asynchronous
        operations such as processing an order.
      </p>

      <button onClick={demonstrateAsync}>
        Run Async Demo
      </button>

      {asyncOutput.map((item, index) => (
        <p key={index}>{item}</p>
      ))}
    </div>
  );
}