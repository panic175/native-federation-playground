import { Component, ElementRef, viewChild, afterNextRender } from '@angular/core';

@Component({
  selector: 'app-mfe5',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  title = 'mfe5 (chart.js)';

  constructor() {
    afterNextRender(() => {
      import('chart.js/auto').then(({ default: Chart }) => {
        const canvasEl = this.canvas()?.nativeElement;
        if (!canvasEl) return;

        new Chart(canvasEl, {
          type: 'bar',
          data: {
            labels: ['Angular', 'React', 'Vue', 'Svelte', 'Solid', 'Qwik'],
            datasets: [
              {
                label: 'Popularity (made up)',
                data: [95, 88, 75, 60, 45, 40],
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: false },
            },
          },
        });
      });
    });
  }
}
