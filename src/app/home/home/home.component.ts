import { Component, OnInit } from '@angular/core';
import { CompatibilityService } from '../../services/compatibility.service';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})

export class HomeComponent implements OnInit {
  compatibilityIssues: string[] = [];

  constructor(private compatibilityService: CompatibilityService) {}

  ngOnInit(): void {
    const compatibility = this.compatibilityService.checkCompatibility();
    this.compatibilityIssues = compatibility.issues;
  }
}
