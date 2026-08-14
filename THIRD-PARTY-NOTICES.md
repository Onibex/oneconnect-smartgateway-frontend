# Third-Party Notices

**OneConnect — Frontend dashboard for SAP-to-Kafka data integration**
Copyright (c) 2026 Onibex. All rights reserved.

OneConnect is source-available under [LICENSE.md](LICENSE.md) (PolyForm
Strict 1.0.0 / PolyForm Free Trial 1.0.0). That license covers **only
Onibex's own material** in this repository (the application code under
`src/`, configuration, and documentation).

This application depends on the open-source and commercial packages listed
below, each distributed under its own license. Installing dependencies via
`npm install` pulls these packages from npm (or, for `xlsx`, from the SheetJS
CDN as pinned in `package.json`); none of their source is copied into this
repository. When you build or deploy OneConnect you are responsible for
complying with each package's license.

## ⚠️ Commercial dependency: @mui/x-data-grid-pro

`@mui/x-data-grid-pro` is **not** open source. It is commercial software
licensed directly by MUI (Material-UI SAS) under the MUI X End User License
Agreement (EULA). Onibex does not bundle or redistribute it: `npm install`
fetches it from MUI's own npm registry, under your own relationship with MUI
— it is not sublicensed through Onibex, and this repository's license does
not cover it. See <https://mui.com/x/introduction/licensing/> and the MUI X
EULA at <https://mui.com/legal/mui-x-eula/>.

Two clauses matter in practice:

- **Per-developer, not per-deployment (EULA Art. 7.1).** A license is
  required for every developer who works on the front-end code of a project
  that incorporates the software, "regardless of whether they use it
  directly or indirectly" — independent of whether the project itself is
  open source, source-available, or how it's licensed downstream. If your
  team modifies OneConnect's front-end, this applies to your developers, not
  just to whoever deploys it.
- **Evaluation window doesn't track Onibex's trial (EULA Art. 6).** MUI's
  free evaluation is 30 days and **non-production only** (development,
  testing, bug reproduction). It runs on its own clock, separate from the
  32-day PolyForm Free Trial in [LICENSE.md](LICENSE.md). Running OneConnect
  against real/production data during the Onibex trial can fall outside
  MUI's evaluation terms even while still inside Onibex's.
- Without a valid key, the component renders with a watermark and a console
  warning but keeps working — end users are not blocked. No MUI X license
  key is stored anywhere in this repository.

## Dependencies and their licenses

| Package | License |
|---|---|
| @date-io/dayjs | MIT |
| @emotion/cache, @emotion/react, @emotion/server, @emotion/styled | MIT |
| @fortawesome/fontawesome-svg-core, @fortawesome/react-fontawesome | MIT |
| @fortawesome/free-solid-svg-icons | MIT (code) / CC BY 4.0 (icons) — see below |
| @mui/icons-material, @mui/material | MIT |
| @mui/x-charts, @mui/x-data-grid, @mui/x-data-grid-generator, @mui/x-date-pickers | MIT (MUI X Community plan) |
| @mui/x-data-grid-pro | **Commercial (MUI X EULA)** — see above |
| @reduxjs/toolkit, react-redux, redux | MIT |
| axios | MIT |
| bootstrap, react-bootstrap, reactstrap | MIT |
| clsx | MIT |
| date-fns | MIT |
| dayjs | MIT |
| env-cmd | MIT |
| exceljs | MIT |
| flag-icons | MIT |
| formik | Apache License 2.0 |
| i18next, react-i18next | MIT |
| js-sha256 | MIT |
| lodash | MIT |
| moment | MIT |
| nanoid | MIT |
| next | MIT |
| nprogress | MIT |
| prop-types | MIT |
| react, react-dom | MIT |
| react-copy-to-clipboard | MIT |
| react-hot-toast | MIT |
| react-markdown | MIT |
| react-phone-input-2 | MIT |
| react-syntax-highlighter | MIT |
| recharts | MIT |
| save | MIT |
| simplebar, simplebar-react | MIT |
| sweetalert2 | MIT |
| xlsx (SheetJS Community Edition, from cdn.sheetjs.com) | Apache License 2.0 |
| yup | MIT |
| @svgr/webpack, eslint, eslint-config-next *(dev only)* | MIT |

## Notes

- **Font Awesome Free** (`@fortawesome/free-solid-svg-icons` and related
  packages) is dual/triple-licensed: the JavaScript/SVG-core code is MIT, the
  icons are CC BY 4.0, and the webfonts are SIL OFL 1.1. This project uses
  the icons via the React/SVG-core integration; attribution for the icon set
  is preserved here per Font Awesome's Free license. See
  <https://fontawesome.com/license/free>.
- **SheetJS (`xlsx`)** is installed from `https://cdn.sheetjs.com/...tgz` as
  pinned in `package.json`, not from the npm registry, per the project's own
  distribution instructions. It is licensed under Apache License 2.0; the
  required attribution is included below. See
  <https://docs.sheetjs.com/docs/miscellany/license/>.
- This is a dependency manifest, not a guarantee: dependency licenses can
  change between versions. Run `npx license-checker` (or equivalent) against
  your installed `node_modules` before redistributing a built artifact, and
  update this file if it drifts from `package-lock.json`.
- Apache Kafka, Confluent Cloud/Platform, and SAP BTP are optional external
  systems OneConnect can connect to; no code from those products is bundled
  in this repository. See the trademark notice in [NOTICE](NOTICE).

## Closing clause

Third-party packages retain their own licenses; nothing in LICENSE.md
relicenses them. The Onibex license applies only to Onibex's own material in
this repository.

================================================================================
MIT License — full text (applies to the MIT-licensed packages above)
================================================================================

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Each MIT-licensed package above retains its own copyright holder(s) as
recorded in that package's own LICENSE file under node_modules/ — this text
is reproduced once for brevity and is not a claim of Onibex copyright over
third-party code.

================================================================================
Apache License 2.0 — full text (applies to formik and xlsx/SheetJS above)
================================================================================


                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

The actual copyright holder and year for each Apache-2.0 package (formik;
xlsx / SheetJS Community Edition) is recorded in that package's own LICENSE
file under node_modules/ and in its upstream repository — this text is
reproduced once for brevity and is not a claim of Onibex copyright over
third-party code.
