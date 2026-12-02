const Info = () => {
  return (
    <section className="block">
      <div className="block__head">
        <h2 className="block__title">Useful Links</h2>
      </div>
      <div className="block__body links">
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="https://gamefromscratch.com/mixamo-character-animation-combiner/"
        >
          Tutorial Godot
        </a>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href="https://tympanus.net/codrops/2019/10/14/how-to-create-an-interactive-3d-character-with-three-js/"
        >
          Interactive Characters with three.js
        </a>
      </div>
    </section>
  );
};

export default Info;
