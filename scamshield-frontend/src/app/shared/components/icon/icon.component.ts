import { Component, Input, OnInit, OnChanges, SimpleChanges, ElementRef, Renderer2, inject } from '@angular/core';
import { LucideIconData } from 'lucide-angular';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: '',
})
export class IconComponent implements OnInit, OnChanges {
  @Input({ required: true }) data!: LucideIconData;
  @Input() size = 24;
  @Input() strokeWidth = 2;

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private renderer = inject(Renderer2);

  ngOnInit(): void {
    this.renderIcon();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    this.renderIcon();
  }

  private renderIcon(): void {
    const hostEl = this.host.nativeElement;
    hostEl.innerHTML = '';

    if (!this.data || this.data.length === 0) return;

    const svg = this.renderer.createElement('svg', 'svg');
    this.renderer.setAttribute(svg, 'xmlns', 'http://www.w3.org/2000/svg');
    this.renderer.setAttribute(svg, 'width', String(this.size));
    this.renderer.setAttribute(svg, 'height', String(this.size));
    this.renderer.setAttribute(svg, 'viewBox', '0 0 24 24');
    this.renderer.setAttribute(svg, 'fill', 'none');
    this.renderer.setAttribute(svg, 'stroke', 'currentColor');
    this.renderer.setAttribute(svg, 'stroke-width', String(this.strokeWidth));
    this.renderer.setAttribute(svg, 'stroke-linecap', 'round');
    this.renderer.setAttribute(svg, 'stroke-linejoin', 'round');

    for (const [tag, attrs] of this.data) {
      const el = this.renderer.createElement(tag, 'svg');
      for (const key in attrs) {
        this.renderer.setAttribute(el, key, String(attrs[key]));
      }
      this.renderer.appendChild(svg, el);
    }

    this.renderer.appendChild(hostEl, svg);
  }
}
