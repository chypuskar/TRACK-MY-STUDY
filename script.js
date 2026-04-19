fetch('data.json')
  .then(res => res.json())
  .then(data => init(data));

let courseData;
let completed = [];

function init(data) {
  courseData = data;
  renderTargets();
}

function renderTargets() {
  const targetList = document.getElementById('targetList');
  targetList.innerHTML = '';

  courseData.chapters.forEach((ch, i) => {
    let li = document.createElement('li');
    li.innerHTML = `<b>${ch.name}</b>`;

    ch.subchapters.forEach((sub, j) => {
      let subItem = document.createElement('div');
      subItem.innerHTML = `
        <input type="checkbox" onchange="markDone(${i}, ${j})"> ${sub}
      `;
      li.appendChild(subItem);
    });

    targetList.appendChild(li);
  });
}

function markDone(i, j) {
  completed.push({i, j});
  renderProgress();
}

function renderProgress() {
  const progressList = document.getElementById('progressList');
  progressList.innerHTML = '';

  completed.forEach(item => {
    let ch = courseData.chapters[item.i];
    let sub = ch.subchapters[item.j];

    let li = document.createElement('li');
    li.textContent = `${ch.name} - ${sub}`;
    progressList.appendChild(li);
  });

  let total = courseData.chapters.reduce((acc, ch) => acc + ch.subchapters.length, 0);
  let percent = ((completed.length / total) * 100).toFixed(2);

  document.getElementById('progressText').textContent = `Completed ${completed.length}/${total} (${percent}%)`;
  document.getElementById('bar').style.width = percent + '%';
}

function calculatePlan() {
  let days = document.getElementById('totalDays').value;
  if (!days) return;

  let total = courseData.chapters.reduce((acc, ch) => acc + ch.subchapters.length, 0);
  let perDay = (total / days).toFixed(2);

  let todayProgress = completed.length;
  let idealProgress = Math.min(total, Math.floor(days * perDay));

  let nextTasks = suggestNext();

  document.getElementById('planText').innerHTML =
    `You need to complete ${perDay} subchapters per day.<br>
     Ideal progress: ${idealProgress}<br>
     Your progress: ${todayProgress}<br><br>
     Next tasks:<br>${nextTasks.join('<br>')}`;
}

function suggestNext() {
  let remaining = [];

  courseData.chapters.forEach((ch, i) => {
    ch.subchapters.forEach((sub, j) => {
      if (!completed.find(c => c.i === i && c.j === j)) {
        remaining.push(`${ch.name} - ${sub}`);
      }
    });
  });

  return remaining.slice(0, 3);
}
